# 使用 SWE-Bench 评测 Cline 指南

## 当前状态

Cline 目前还没有完整实现 SWE-Bench 评测适配器。虽然 `evals/cli/src/adapters/swe-bench.ts` 存在，但它只是一个**虚拟实现（dummy implementation）**，不能真正运行 SWE-Bench 评测。

## SWE-Bench 简介

SWE-Bench 是一个专注于软件工程任务的大型评测基准，包含：

- **真实世界的 GitHub issue**：来自开源项目的实际 bug 和功能请求
- **多编程语言**：支持多种编程语言和框架
- **复杂任务**：需要理解代码库结构、导航多个文件、理解上下文
- **测试验证**：通过运行项目的测试套件来验证修复

## 实现完整 SWE-Bench 适配器的步骤

### 1. 了解 SWE-Bench 数据结构

SWE-Bench 任务通常包含：
- **Issue 描述**：需要修复的问题或添加的功能
- **代码仓库**：需要修改的代码库
- **Patch 文件**：参考的修复方案（可选，用于生成测试数据）
- **测试套件**：用于验证修复的测试

### 2. 克隆 SWE-Bench 仓库

```bash
cd evals/repositories
git clone https://github.com/SWE-bench/SWE-bench.git swe-bench
cd swe-bench
```

### 3. 安装 SWE-Bench

```bash
pip install swe-bench
```

或者查看 SWE-Bench 的官方安装指南：
- 官方仓库: https://github.com/SWE-bench/SWE-bench
- 文档: https://www.swebench.com/

### 4. 实现 SWEBenchAdapter

参考现有的 `ExercismAdapter` 实现，你需要实现以下方法：

```typescript
export class SWEBenchAdapter implements BenchmarkAdapter {
    name = "swe-bench"
    
    async setup(): Promise<void> {
        // 1. 克隆或更新 SWE-Bench 数据集
        // 2. 下载/准备需要的代码仓库
        // 3. 设置环境
    }
    
    async listTasks(): Promise<Task[]> {
        // 1. 读取 SWE-Bench 任务列表
        // 2. 解析任务数据
        // 3. 返回 Task 对象数组
    }
    
    async prepareTask(taskId: string): Promise<Task> {
        // 1. 根据 taskId 获取任务详情
        // 2. 设置工作空间（克隆目标仓库到特定版本）
        // 3. 准备测试环境
        // 4. 返回 Task 对象
    }
    
    async verifyResult(task: Task, result: any): Promise<VerificationResult> {
        // 1. 运行测试套件
        // 2. 检查文件变化
        // 3. 评估修复质量
        // 4. 返回验证结果
    }
}
```

### 5. 集成 Cline 测试服务器

Cline 的测试系统使用 HTTP 服务器 (`src/services/test/TestServer.ts`)：

```typescript
// 在 prepareTask 中
const testServer = new TestServer({
    workspacePath: task.workspacePath,
    // 其他配置
})

// 启动测试服务器
await testServer.start()
```

### 6. 运行评测

一旦实现完成，可以通过以下方式运行：

```bash
cd evals/cli
npm install
npm run build

# 设置 SWE-Bench
node dist/index.js setup --benchmarks swe-bench

# 运行评测
node dist/index.js run --benchmark swe-bench --model claude-3-5-sonnet-20241022 --count 10

# 生成报告
node dist/index.js report --format markdown
```

## SWE-Bench 数据结构示例

SWE-Bench 任务通常以 JSON 格式存储：

```json
{
    "instance_id": "django__django-12345",
    "repo": "django/django",
    "base_commit": "abc123...",
    "problem_statement": "Fix a bug in the ORM where...",
    "test_patch": "diff --git a/tests/...",
    "test_patch_raw": "...",
    "patch": "diff --git a/django/db/...",
    "environment_setup_commit": "def456..."
}
```

## 参考实现

### ExercismAdapter 示例

查看 `evals/cli/src/adapters/exercism.ts` 了解完整的适配器实现：

1. **setup()**: 克隆仓库、设置环境
2. **listTasks()**: 扫描文件系统，发现任务
3. **prepareTask()**: 准备特定的工作空间
4. **verifyResult()**: 运行测试，评估结果

### 与 Cline 的集成

Cline 使用以下方式与评测系统交互：

```typescript
// 在 src/services/test/TestServer.ts 中
// TestServer 负责：
// 1. 启动一个临时的 VSCode 实例
// 2. 加载 Cline 扩展
// 3. 执行任务
// 4. 收集结果
```

## 当前可用的评测

目前 Cline 支持以下评测：

1. **Exercism** ✅ - 已完全实现
2. **SWE-Bench** ❌ - 仅虚拟实现
3. **SWELancer** ❌ - 仅虚拟实现
4. **Multi-SWE-Bench** ❌ - 仅虚拟实现

## Diff Edit 评测

Cline 还支持专门的 Diff Edit 评测：

```bash
# 运行 diff edit 评测
cd evals/cli
node dist/index.js run-diff-eval \
  --model-ids "anthropic/claude-3-5-sonnet-20241022" \
  --max-cases 10 \
  --valid-attempts-per-case 2
```

这个评测专门测试模型的精确文件编辑能力。

## 贡献

如果你想为 Cline 实现完整的 SWE-Bench 适配器，欢迎提交 Pull Request！

实现步骤总结：
1. Fork Cline 仓库
2. 实现 `SWEBenchAdapter` 类
3. 编写测试
4. 提交 PR

有关更多信息，请查看：
- Cline Contributing Guide: `CONTRIBUTING.md`
- SWE-Bench 文档: https://www.swebench.com/
- SWE-Bench GitHub: https://github.com/SWE-bench/SWE-bench

## 联系方式

如有问题或需要帮助，可以：
- 在 GitHub 上提交 Issue
- 加入 Cline Discord
- 查看 Discussions

---

*最后更新：基于 Cline 3.33.1 代码库*

