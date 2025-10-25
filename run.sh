pushd dist/

rm -f *
ln -s ../assets/ .

popd

parcel index.html guide.html
