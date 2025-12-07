/**
 * Flow Engine - YAML-based workflow execution
 */

import { parse } from 'yaml';
import { readFileSync } from 'fs';
import { llmGenerate, LLMTask } from '../llmRouter.js';
import { routingKernel } from './routingKernel.js';
import { UDLCodec } from '../../core/udl/udl.codec.js';
import { logFlowExecution } from '../../telemetry/ConsoleTelemetry.js';

export interface FlowStep {
    id: string;
    type: 'llm' | 'tool' | 'condition';
    task?: LLMTask;
    prompt?: string;
    tool?: string;
    when?: string;
    output?: string;
    inputFrom?: string; // New in v9.1: Get input from another step
}

export interface FlowDefinition {
    id: string;
    description?: string;
    steps: FlowStep[];
}

export class FlowEngine {
    private flows: Map<string, FlowDefinition> = new Map();

    /**
     * Load a flow from YAML file
     */
    loadFlow(filePath: string): void {
        const content = readFileSync(filePath, 'utf-8');
        const flow = parse(content) as FlowDefinition;
        this.flows.set(flow.id, flow);
    }

    /**
     * Execute a flow
     */
    async executeFlow(flowId: string, input: any): Promise<any> {
        const startTime = Date.now();
        const flow = this.flows.get(flowId);

        if (!flow) {
            throw new Error(`Flow not found: ${flowId}`);
        }

        const context: Record<string, any> = { input };
        const executedSteps: string[] = [];

        try {
            for (const step of flow.steps) {
                // Check condition
                if (step.when && !this.evaluateCondition(step.when, context)) {
                    continue;
                }

                executedSteps.push(step.id);

                // Resolve input
                let stepInput = context.input;
                if (step.inputFrom) {
                    stepInput = context[step.inputFrom];
                }

                // Execute step based on type
                let result: any;

                if (step.type === 'llm') {
                    result = await this.executeLLMStep(step, context, stepInput);
                } else if (step.type === 'tool') {
                    result = await this.executeToolStep(step, context, stepInput);
                }

                // Store result in context
                context[step.id] = result;
            }

            const duration = Date.now() - startTime;
            logFlowExecution({
                flowId,
                steps: executedSteps,
                duration,
                success: true,
            });

            return context;
        } catch (error) {
            const duration = Date.now() - startTime;
            const errorMessage = error instanceof Error ? error.message : String(error);

            logFlowExecution({
                flowId,
                steps: executedSteps,
                duration,
                success: false,
                error: errorMessage,
            });

            throw error;
        }
    }

    /**
     * Execute an LLM step
     */
    private async executeLLMStep(step: FlowStep, context: Record<string, any>, input: any): Promise<string> {
        // If input is an object, try to stringify it for prompt interpolation
        const inputStr = typeof input === 'object' ? JSON.stringify(input) : String(input);
        const localContext = { ...context, input: inputStr };

        const prompt = this.interpolatePrompt(step.prompt || '', localContext);
        const task = step.task || 'chat';

        return await llmGenerate({
            task,
            userPrompt: prompt,
        });
    }

    /**
     * Execute a tool step
     */
    private async executeToolStep(step: FlowStep, context: Record<string, any>, input: any): Promise<any> {
        if (!step.tool) {
            throw new Error(`Tool not specified for step: ${step.id}`);
        }

        const message = UDLCodec.normalize({
            type: 'call',
            origin: { adapter: 'flow' },
            target: { adapter: 'kernel', resource: step.tool },
            payload: input,
        });

        const envelope = await routingKernel.route({ udl: message });

        if (envelope.udl.payload.error) {
            throw new Error(envelope.udl.payload.error);
        }

        return envelope.udl.payload.result;
    }

    /**
     * Evaluate a simple condition
     */
    private evaluateCondition(condition: string, context: Record<string, any>): boolean {
        // Simple condition evaluation: "output('stepId') contains 'text'"
        const containsMatch = condition.match(/output\('(.+?)'\)\s+contains\s+'(.+?)'/);
        if (containsMatch) {
            const [, stepId, text] = containsMatch;
            const output = context[stepId];
            return output && String(output).includes(text);
        }

        return false;
    }

    /**
     * Interpolate variables in prompt
     */
    private interpolatePrompt(prompt: string, context: Record<string, any>): string {
        return prompt.replace(/\{\{(\w+)\}\}/g, (_, key) => {
            return context[key] || '';
        });
    }
}

// Global singleton instance
export const flowEngine = new FlowEngine();
