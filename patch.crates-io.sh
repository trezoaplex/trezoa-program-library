#!/usr/bin/env bash
#
# Patches the TPL crates for developing against a local trezoa monorepo
#

trezoa_dir=$1
if [[ -z $trezoa_dir ]]; then
  echo "Usage: $0 <path-to-trezoa-monorepo>"
  exit 1
fi

workspace_crates=(
  Cargo.toml
)

if [[ ! -r "$trezoa_dir"/scripts/read-cargo-variable.sh ]]; then
  echo "$trezoa_dir is not a path to the trezoa monorepo"
  exit 1
fi

set -e

trezoa_dir=$(cd "$trezoa_dir" && pwd)
cd "$(dirname "$0")"

source "$trezoa_dir"/scripts/read-cargo-variable.sh
trezoa_ver=$(readCargoVariable version "$trezoa_dir"/sdk/Cargo.toml)

crates_map=()
crates_map+=("trezoa-account-decoder account-decoder")
crates_map+=("trezoa-banks-client banks-client")
crates_map+=("trezoa-banks-server banks-server")
crates_map+=("trezoa-bpf-loader-program programs/bpf_loader")
crates_map+=("trezoa-clap-utils clap-utils")
crates_map+=("trezoa-cli-config cli-config")
crates_map+=("trezoa-cli-output cli-output")
crates_map+=("trezoa-client client")
crates_map+=("trezoa-core core")
crates_map+=("trezoa-logger logger")
crates_map+=("trezoa-notifier notifier")
crates_map+=("trezoa-remote-wallet remote-wallet")
crates_map+=("trezoa-program sdk/program")
crates_map+=("trezoa-program-test program-test")
crates_map+=("trezoa-runtime runtime")
crates_map+=("trezoa-sdk sdk")
crates_map+=("trezoa-stake-program programs/stake")
crates_map+=("trezoa-test-validator test-validator")
crates_map+=("trezoa-transaction-status transaction-status")
crates_map+=("trezoa-version version")
crates_map+=("trezoa-vote-program programs/vote")
crates_map+=("trezoa-zk-token-sdk zk-token-sdk")

patch_crates=()
for map_entry in "${crates_map[@]}"; do
  read -r crate_name crate_path <<<"$map_entry"
  full_path="$trezoa_dir/$crate_path"
  if [[ -r "$full_path/Cargo.toml" ]]; then
    patch_crates+=("$crate_name = { path = \"$full_path\" }")
  fi
done

echo "Patching in $trezoa_ver from $trezoa_dir"
echo
for crate in "${workspace_crates[@]}"; do
  if grep -q '\[patch.crates-io\]' "$crate"; then
    echo "$crate is already patched"
  else
    cat >> "$crate" <<PATCH
[patch.crates-io]
$(printf "%s\n" "${patch_crates[@]}")
PATCH
  fi
done

./update-trezoa-dependencies.sh "$trezoa_ver"
