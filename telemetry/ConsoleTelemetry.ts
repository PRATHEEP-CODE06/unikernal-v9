/**
 * Console Telemetry - Structured logging and metrics
 */

// ANSI color codes
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
};

export interface LogContext {
    traceId?: string;
    spanId?: string;
    [key: string]: any;
}

export interface LLMCallLog {
    provider: string;
    model: string;
    task: string;
    duration: number;
    success: boolean;
    error?: string;
    tokens?: number;
    traceId?: string;
}

export interface ToolExecutionLog {
    toolId: string;
    adapter: string;
    duration: number;
    success: boolean;
    error?: string;
    traceId?: string;
}

export interface FlowExecutionLog {
    flowId: string;
    steps: string[];
    duration: number;
    success: boolean;
    error?: string;
    traceId?: string;
}

// In-memory metrics counters
const metrics = {
    llmCalls: 0,
    toolExecutions: 0,
    flowExecutions: 0,
    errors: 0,
};

export function logLLMCall(log: LLMCallLog): void {
    metrics.llmCalls++;
    if (!log.success) metrics.errors++;

    const timestamp = new Date().toISOString();
    const status = log.success ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
    const color = log.success ? colors.green : colors.red;
    const trace = log.traceId ? ` [${log.traceId}]` : '';

    console.log(
        `${colors.dim}${timestamp}${colors.reset}${trace} ${status} ${colors.cyan}[LLM]${colors.reset} ` +
        `${colors.bright}${log.provider}${colors.reset}/${log.model} ` +
        `task=${log.task} ${color}${log.duration}ms${colors.reset}` +
        (log.error ? ` ${colors.red}error="${log.error}"${colors.reset}` : '')
    );
}

export function logToolExecution(log: ToolExecutionLog): void {
    metrics.toolExecutions++;
    if (!log.success) metrics.errors++;

    const timestamp = new Date().toISOString();
    const status = log.success ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
    const color = log.success ? colors.green : colors.red;
    const trace = log.traceId ? ` [${log.traceId}]` : '';

    console.log(
        `${colors.dim}${timestamp}${colors.reset}${trace} ${status} ${colors.magenta}[TOOL]${colors.reset} ` +
        `${colors.bright}${log.toolId}${colors.reset} ` +
        `adapter=${log.adapter} ${color}${log.duration}ms${colors.reset}` +
        (log.error ? ` ${colors.red}error="${log.error}"${colors.reset}` : '')
    );
}

export function logFlowExecution(log: FlowExecutionLog): void {
    metrics.flowExecutions++;
    if (!log.success) metrics.errors++;

    const timestamp = new Date().toISOString();
    const status = log.success ? `${colors.green}✓${colors.reset}` : `${colors.red}✗${colors.reset}`;
    const color = log.success ? colors.green : colors.red;
    const trace = log.traceId ? ` [${log.traceId}]` : '';

    console.log(
        `${colors.dim}${timestamp}${colors.reset}${trace} ${status} ${colors.yellow}[FLOW]${colors.reset} ` +
        `${colors.bright}${log.flowId}${colors.reset} ` +
        `steps=[${log.steps.join(', ')}] ${color}${log.duration}ms${colors.reset}` +
        (log.error ? ` ${colors.red}error="${log.error}"${colors.reset}` : '')
    );
}

export function logInfo(message: string, context?: LogContext): void {
    const timestamp = new Date().toISOString();
    const trace = context?.traceId ? ` [${context.traceId}]` : '';
    console.log(`${colors.dim}${timestamp}${colors.reset}${trace} ${colors.blue}[INFO]${colors.reset} ${message}`);
}

export function logError(message: string, error?: any, context?: LogContext): void {
    metrics.errors++;
    const timestamp = new Date().toISOString();
    const trace = context?.traceId ? ` [${context.traceId}]` : '';
    console.error(
        `${colors.dim}${timestamp}${colors.reset}${trace} ${colors.red}[ERROR]${colors.reset} ${message}` +
        (error ? ` ${colors.dim}${error}${colors.reset}` : '')
    );
}

export function logWarning(message: string, context?: LogContext): void {
    const timestamp = new Date().toISOString();
    const trace = context?.traceId ? ` [${context.traceId}]` : '';
    console.warn(`${colors.dim}${timestamp}${colors.reset}${trace} ${colors.yellow}[WARN]${colors.reset} ${message}`);
}

export function getMetrics() {
    return { ...metrics };
}
