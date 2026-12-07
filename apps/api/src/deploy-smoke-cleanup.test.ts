/**
 * deploy/ci/smoke.sh 的退出清理（M12-10）：冒烟通过后，第 10 步已经停掉的宿主页静态服务再 kill 一次会失败，
 * 这不能把已通过的冒烟变成失败（2026-12-07 #418 的 deploy-smoke 打印了「冒烟全部通过」却以 1 退出）。
 *
 * 真实执行脚本里的 cleanup 函数（原文取出，set -e 下运行），把 docker 换成什么都不做的替身。只在 Linux 上运行。
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmod, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SMOKE = fileURLToPath(new URL("../../../deploy/ci/smoke.sh", import.meta.url));
const linuxOnly = { skip: process.platform === "linux" ? false : "部署脚本只在 Linux 上运行" };

async function cleanupFunction(): Promise<string> {
  const source = await readFile(SMOKE, "utf8");
  const start = source.indexOf("cleanup() {");
  const end = source.indexOf("\n}\ntrap cleanup EXIT", start);
  assert.ok(start >= 0 && end > start, "smoke.sh 里找不到 cleanup 函数");
  return `${source.slice(start, end)}\n}`;
}

/** 起一个马上退出的进程并等它被回收，得到一个已经不存在的进程号 */
function deadPid(): string {
  const result = spawnSync("bash", ["-c", "true & pid=$!; wait $pid; echo $pid"], { encoding: "utf8" });
  return result.stdout.trim();
}

async function runCleanup(exitStatus: number): Promise<number | null> {
  const dir = await mkdtemp(join(tmpdir(), "smoke-cleanup-"));
  try {
    await writeFile(join(dir, "docker"), "#!/bin/sh\nexit 0\n");
    await chmod(join(dir, "docker"), 0o755);
    const dead = deadPid();
    const script = [
      "set -euo pipefail",
      `root_dir=${JSON.stringify(join(dir, "root"))}`,
      'outer_proxy=x neighbor=x good_image=x good_web_image=x bad_image=x bad_web_image=x next_image=x next_web_image=x neighbor_image=x work_dir=""',
      await cleanupFunction(),
      "trap cleanup EXIT",
      `host_server=${dead} other_server=${dead} heartbeat_server=${dead}`,
      `exit ${exitStatus}`,
    ].join("\n");
    const result = spawnSync("bash", ["-c", script], { encoding: "utf8", env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ""}` } });
    return result.status;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("冒烟已通过、宿主页服务和心跳接收端早已退出：清理时 kill 失败也以 0 退出", linuxOnly, async () => {
  assert.equal(await runCleanup(0), 0);
});

test("冒烟本身失败：清理不吞掉失败，仍以原来的退出码结束", linuxOnly, async () => {
  assert.equal(await runCleanup(1), 1);
});
