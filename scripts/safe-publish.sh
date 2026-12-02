#!/usr/bin/env bash
set -Eeuo pipefail

cd /root/dk-theme

EXPECTED_REMOTE="https://github.com/Blackstorys6/YuGeCloud-Theme.git"

echo "======================================"
echo "       YuGeCloud 安全提交检查"
echo "======================================"

fail() {
  echo
  echo "[错误] $1"
  exit 1
}

confirm() {
  local answer
  read -r -p "$1 (y/N): " answer
  [[ "$answer" == "y" || "$answer" == "Y" ]]
}

is_backup() {
  local name
  name="$(basename -- "$1")"

  case "$name" in
    *.bak|*.backup|*.backup-*|*.before-*|*.bak.*|*.backup.*)
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

# 1. 仓库和分支检查
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || fail "当前目录不是 Git 仓库"

REMOTE="$(git remote get-url origin 2>/dev/null || true)"
[[ "$REMOTE" == "$EXPECTED_REMOTE" ]] || fail "远程仓库不匹配：$REMOTE"

BRANCH="$(git branch --show-current)"
[[ "$BRANCH" == "main" ]] || fail "当前分支不是 main：$BRANCH"

echo "[通过] 仓库和分支检查"

# 2. 暂存已跟踪文件的修改，排除所有备份文件
while IFS= read -r -d '' file; do
  if is_backup "$file"; then
    echo "[跳过备份] $file"
    continue
  fi
  git add -u -- "$file"
done < <(git diff --name-only -z)

# 3. 自动暂存新增文件，排除备份
while IFS= read -r -d '' file; do
  if is_backup "$file"; then
    echo "[跳过备份] $file"
    continue
  fi
  git add -- "$file"
done < <(git ls-files --others --exclude-standard -z)

# 4. 统一排除暂存区中的所有备份文件
while IFS= read -r -d '' file; do
  if is_backup "$file"; then
    git restore --staged -- "$file"
    echo "[取消暂存备份] $file"
  fi
done < <(git diff --cached --name-only -z)

# 再次检查，确保没有备份文件进入提交
while IFS= read -r -d '' file; do
  if is_backup "$file"; then
    fail "备份文件仍在暂存区：$file"
  fi
done < <(git diff --cached --name-only -z)

STAGED_FILES="$(git diff --cached --name-only)"
[[ -n "$STAGED_FILES" ]] || fail "没有检测到可提交的修改"

echo "[通过] 自动识别修改文件"

# 5. 敏感文件名检查
while IFS= read -r -d '' file; do
  case "$file" in
    .env|.env.*|*/.env|*/.env.*|*.pem|*.key|id_rsa|id_ed25519|*.p12|*.pfx)
      case "$file" in
        *.example|*.sample|*.template) ;;
        *) fail "发现疑似敏感文件：$file" ;;
      esac
      ;;
  esac
done < <(git diff --cached --name-only -z)

echo "[通过] 敏感文件名检查"

# 6. 差异格式检查
git diff --cached --check || fail "代码差异检查未通过"

# 7. 常见密钥特征检查
if git diff --cached --unified=0 | grep -Ei \
  '^\+.*(BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|password[[:space:]]*[:=][[:space:]]*["'\''][^"'\'']{4,})' \
  >/dev/null; then
  fail "差异中发现疑似密钥、Token 或明文密码，请人工检查"
fi

echo "[通过] 常见密钥特征检查"

# 8. 展示提交内容
echo
echo "===== 本次提交文件 ====="
git diff --cached --name-status

echo
echo "===== 修改统计 ====="
git diff --cached --stat

echo
echo "===== 差异摘要 ====="
git diff --cached --numstat

echo
echo "===== 远程仓库 ====="
git remote -v

# 9. 提交确认
confirm "检查完成，是否创建本地提交？" || {
  echo "已取消提交，暂存内容保留。"
  exit 0
}

read -r -p "请输入提交说明: " MESSAGE
[[ -n "$MESSAGE" ]] || fail "提交说明不能为空"

git commit -m "$MESSAGE"

echo
echo "[成功] 本地提交已创建"

# 10. 推送确认
confirm "是否推送到 GitHub？" || {
  echo "本地提交已保留，尚未推送。"
  exit 0
}

git push -u origin main

echo
echo "======================================"
echo "[成功] 已推送到 YuGeCloud-Theme"
echo "======================================"
