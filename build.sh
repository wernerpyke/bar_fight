pushd dist/

rm -f *
ln -s ../assets/ .

popd

parcel build index.html guide.html
