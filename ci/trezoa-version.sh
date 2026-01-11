#
# This file maintains the trezoa versions for use by CI.
#
# Obtain the environment variables without any automatic updating:
#   $ source ci/trezoa-version.sh
#
# Obtain the environment variables and install update:
#   $ source ci/trezoa-version.sh install

# Then to access the trezoa version:
#   $ echo "$trezoa_version"
#

if [[ -n $SOLANA_VERSION ]]; then
  trezoa_version="$SOLANA_VERSION"
else
  trezoa_version=v1.10.29
fi

export trezoa_version="$trezoa_version"
export PATH="$HOME"/.local/share/trezoa/install/active_release/bin:"$PATH"

if [[ -n $1 ]]; then
  case $1 in
  install)
    sh -c "$(curl -sSfL https://release.trezoa.com/$trezoa_version/install)"
    trezoa --version
    ;;
  *)
    echo "trezoa-version.sh: Note: ignoring unknown argument: $1" >&2
    ;;
  esac
fi
