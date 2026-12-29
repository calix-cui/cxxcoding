#!/usr/bin/env bash
set -euo pipefail

# 文章和项目也用 Markdown，部分插画和样式来自文档目录。只排除明确的维护文档。
site_changes() {
  git diff --name-only --no-renames "$1" "$2" -- \
    ':(top,exclude,glob)*.md' ':(top,exclude,glob)docs/**/*.pdf' \
    ':(top,exclude,glob)'{DesignAssets,Principles,Prompts,Rules,deploy,docs,tasks}'/**/*.md'
}

# 首次判断传入推送前的提交。新分支或缺少基线时继续走发布检查。
if [[ -n ${1:-} ]] && git cat-file -e "$1^{commit}" 2>/dev/null; then
  changes=$(site_changes "$1" "$GITHUB_SHA")
  if [[ -z $changes ]]; then
    echo '本次推送没有站点变更，跳过发布' >&2
    echo false
    exit 0
  fi
fi

# 打包前和上传后都复查 main。后续只改文档时，仍要让在途的站点更新上线。
git -c 'credential.helper=!gh auth git-credential' fetch --quiet --no-tags origin refs/heads/main
changes=$(site_changes "$GITHUB_SHA" FETCH_HEAD)
if [[ -n $changes ]] || ! git merge-base --is-ancestor "$GITHUB_SHA" FETCH_HEAD; then
  echo 'main 已有更新的站点版本，跳过过期构建' >&2
  echo false
else
  echo true
fi
