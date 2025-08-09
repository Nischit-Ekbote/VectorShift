// toolbar.js

import { DraggableNode } from './draggableNode';
import { ArrowDownToLine, ArrowUpToLine, Bot, Braces, Database, MessageSquarePlus, Type, Vote, Equal } from 'lucide-react'
import { DecisionNode } from './nodes/DecisionNode';

export const PipelineToolbar = () => {

    return (
        <div style={{ position : 'fixed', bottom: 10, left : "50%", transform: 'translateX(-50%)',  zIndex: 49, display: 'flex', justifyContent: 'center' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <DraggableNode type='customInput' label='Input' icon={<ArrowDownToLine />} />
                <DraggableNode type='llm' label='LLM' icon={<Bot/>}/>
                <DraggableNode type='customOutput' label='Output'  icon={<ArrowUpToLine />} />
                <DraggableNode type='text' label='Text' icon ={<Type/>}/>
                <DraggableNode type='decision' label='Decision' icon ={<Vote/>}/>
                <DraggableNode type='database' label='Database' icon ={<Database/>}/>
                <DraggableNode type='api' label='Api' icon={<Braces/>}/>
                <DraggableNode type='prompt' label='Prompt' icon={<MessageSquarePlus/>}/>
                <DraggableNode type='math' label='Math' icon={<Equal/>}/>
            </div>
        </div>
    );
};
