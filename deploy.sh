./build.sh

cp favicon.ico dist/

pushd dist

aws s3 sync --delete . s3://bucketname  --acl public-read

popd
