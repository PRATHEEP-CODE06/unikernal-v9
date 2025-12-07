/**
 * Kernel Envelope - Combines UDL messages with UDM tool definitions
 */

import { UDLMessage } from '../udl/udl.types.js';
import { UDMToolDefinition } from '../udm/udm.types.js';

export interface KernelEnvelope {
    udl: UDLMessage;
    tool?: UDMToolDefinition;
}
