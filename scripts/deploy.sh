#!/usr/bin/env bash
set -euo pipefail

port=${DEPLOY_PORT:-22}
[[ $port =~ ^[0-9]+$ && $DEPLOY_HOST =~ ^[a-zA-Z0-9][a-zA-Z0-9.-]*$ &&
   $DEPLOY_USER =~ ^[a-zA-Z_][a-zA-Z0-9_-]*$ && $DEPLOY_ROOT =~ ^(/[a-zA-Z0-9_-][a-zA-Z0-9_.-]*)+$ ]] ||
  { echo '请检查部署主机、端口、用户和绝对目录' >&2; exit 1; }
version="$GITHUB_SHA-$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
[[ $version =~ ^[0-9a-f]{40}-[0-9]+-[0-9]+$ ]]
previous=$(jq -er '.sha' "$RUNNER_TEMP/previous.json")
[[ $previous =~ ^(bootstrap|[0-9a-f]{40})$ ]]

keys=$(mktemp -d)
trap 'rm -rf "$keys"' EXIT
umask 077
printf '%s\n' "$DEPLOY_KEY" > "$keys/key"
printf '%s\n' "$DEPLOY_KNOWN_HOSTS" > "$keys/known_hosts"
unset DEPLOY_KEY DEPLOY_KNOWN_HOSTS
remote() {
  ssh -o BatchMode=yes -o ConnectTimeout=10 -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes \
    -o "UserKnownHostsFile=$keys/known_hosts" -p "$port" -i "$keys/key" "$DEPLOY_USER@$DEPLOY_HOST" "$@"
}

# 每次上传都新建目录，网络中断或任务过期不会影响 current。
remote "umask 022 && cd $DEPLOY_ROOT/releases && mkdir $version && tar -xzf - -C $version" < site.tar.gz
head=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/main" --jq .object.sha)
[[ $head =~ ^[0-9a-f]{40}$ ]]
if [[ $head != "$GITHUB_SHA" ]]; then
  echo "跳过过期版本 ${version}，main 已更新到 $head"
  exit 0
fi
remote "python3 - $DEPLOY_ROOT $version $previous" < scripts/release.py
