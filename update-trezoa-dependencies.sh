#!/usr/bin/env bash
#
# Updates the trezoa version in all the TPL crates
#

trezoa_ver=$1
if [[ -z $trezoa_ver ]]; then
  echo "Usage: $0 <new-trezoa-version>"
  exit 1
fi

cd "$(dirname "$0")"
source ./ci/trezoa-version.sh
old_trezoa_ver=${trezoa_version#v}

sed -i'' -e "s#trezoa_version=v.*#trezoa_version=v${trezoa_ver}#" ./ci/trezoa-version.sh
sed -i'' -e "s#trezoa_version = \".*\"#trezoa_version = \"${trezoa_ver}\"#" ./Trezoa.toml

declare tomls=()
while IFS='' read -r line; do tomls+=("$line"); done < <(find . -name Cargo.toml)

crates=(
  trezoa-account-decoder
  trezoa-banks-client
  trezoa-banks-server
  trezoa-bpf-loader-program
  trezoa-clap-utils
  trezoa-cli-config
  trezoa-cli-output
  trezoa-client
  trezoa-core
  trezoa-logger
  trezoa-notifier
  trezoa-program
  trezoa-program-test
  trezoa-remote-wallet
  trezoa-runtime
  trezoa-sdk
  trezoa-stake-program
  trezoa-test-validator
  trezoa-transaction-status
  trezoa-vote-program
  trezoa-version
  trezoa-zk-token-sdk
)

set -x
for crate in "${crates[@]}"; do
  sed -E -i'' -e "s:(${crate} = \")(=?)${old_trezoa_ver}\".*:\1\2${trezoa_ver}\":" "${tomls[@]}"
done
