//https://johnlouros.com/blog/uploading-a-angular-app-to-S3-with-npm

const accessKeyId = ''; //Change with real accessKeyId
const secretAccessKey = ''; //Change with real secretAccessKey
const region = 'us-east-1'; //Change with region of your bucket

let s3BucketName = 'admin.dev.';
let env = 'dev';

if (process.argv.length > 2) {
  env = process.argv[2];
  switch (env) {
    case 'dev':
      s3BucketName = 'admin.dev.';
      break;
    case 'staging':
      s3BucketName = 'admin.staging.';
      break;
    case 'prod':
      s3BucketName = 'admin.';
      break;
    default:
      process.stderr.write(
        'ERROR: The third parameter should be a value (dev, staging, or prod) representing the running environment.\n'
      );
      process.exit(1);
  }
}

const AWS = require('aws-sdk'); // imports AWS SDK
const mime = require('mime-types'); // mime type resolver
const fs = require('fs'); // utility from node.js to interact with the file system
const path = require('path'); // utility from node.js to manage file/folder paths
const zlib = require('zlib');
const execSync = require('child_process').execSync;
const readline = require('readline');

execSync(`ng build --configuration=${env}`, { stdio: 'inherit' });

// configuration necessary for this script to run
const config = {
  s3BucketName: s3BucketName,
  folderPath: './dist', // path relative script's location
};

AWS.config.update({ accessKeyId, secretAccessKey });
AWS.config.region = region;

// initialise S3 client
const s3 = new AWS.S3({
  signatureVersion: 'v4',
});

let url = 'http://' + config.s3BucketName + '.s3-website.' + AWS.config.region + '.amazonaws.com/';
console.log('Deploying Website to:\n', url, '\n');

// resolve full folder path
const distFolderPath = path.join(__dirname, config.folderPath);

// Normalize \\ paths to / paths.
function unixifyPath(filepath) {
  return process.platform === 'win32' ? filepath.replace(/\\/g, '/') : filepath;
}

let counter = 0;

// Recurse into a directory, executing callback for each file.
async function walk(rootdir, callback, subdir) {
  // is sub-directory
  const isSubdir = !!subdir;
  // absolute path
  const abspath = subdir ? path.join(rootdir, subdir) : rootdir;

  // read all files in the current directory
  await fs.readdirSync(abspath).forEach((filename) => {
    // full file path
    const filepath = path.join(abspath, filename);
    // check if current path is a directory
    if (fs.statSync(filepath).isDirectory()) {
      return walk(rootdir, callback, unixifyPath(path.join(subdir || '', filename || '')));
    } else {
      counter += 1; // keep track of files to upload

      return fs.readFile(filepath, (error, fileContent) => {
        // if unable to read file contents, throw exception
        if (error) {
          throw error;
        }

        let bufferObject = new Buffer.from(fileContent);
        zlib.gzip(bufferObject, function (err, zippedData) {
          if (err) {
            console.log('error in gzip compression using zlib module', err);
            throw error;
          }

          // map the current file with the respective MIME type
          const mimeType = mime.lookup(filepath);

          // build S3 PUT object request
          const s3Obj = {
            // set appropriate S3 Bucket path
            Bucket: isSubdir ? `${config.s3BucketName}/${subdir}` : config.s3BucketName,
            Key: filename,
            Body: zippedData,
            ContentType: mimeType,
            ACL: 'public-read',
            ContentEncoding: 'gzip',
          };

          // upload file to S3
          s3.putObject(s3Obj, (res) => {
            if (res) {
              throw new Error("Failed to upload '${filepath}'");
            } else {
              readline.clearLine(process.stdout, 0);
              readline.cursorTo(process.stdout, 0, null);
              process.stdout.write(`Successfully uploaded '${filepath}'\r`);
              counter -= 1;
            }

            if (counter == 0) {
              readline.clearLine(process.stdout, 0);
              readline.cursorTo(process.stdout, 0, null);
              console.log(`Successfully uploaded directory: '${distFolderPath}'`);
            }
          });
        });
      });
    }
  });
}

// start upload process
walk(distFolderPath, (filepath, rootdir, subdir, filename) => {});
