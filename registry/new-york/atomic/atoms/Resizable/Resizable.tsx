'use client'

import * as React from 'react'
import {
  ResizableHandle as BaseResizableHandle,
  ResizablePanel as BaseResizablePanel,
  ResizablePanelGroup as BaseResizablePanelGroup,
} from '@/components/ui/resizable'

// Note: react-resizable-panels library does not support refs on Panel/Group/Separator

interface ResizablePanelGroupProps extends React.ComponentProps<typeof BaseResizablePanelGroup> {}

interface ResizablePanelProps extends React.ComponentProps<typeof BaseResizablePanel> {}

interface ResizableHandleProps extends React.ComponentProps<typeof BaseResizableHandle> {}

function ResizablePanelGroup(props: ResizablePanelGroupProps): React.JSX.Element {
  return <BaseResizablePanelGroup {...props} />
}

function ResizablePanel(props: ResizablePanelProps): React.JSX.Element {
  return <BaseResizablePanel {...props} />
}

function ResizableHandle(props: ResizableHandleProps): React.JSX.Element {
  return <BaseResizableHandle {...props} />
}

export {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  type ResizablePanelGroupProps,
  type ResizablePanelProps,
  type ResizableHandleProps,
}
