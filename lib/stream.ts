import type { StreamEvent } from "@/types";

export function encodeSSE(event: StreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export function createSSEStream(): {
  stream: ReadableStream;
  emit: (event: StreamEvent) => void;
  close: () => void;
} {
  let controller: ReadableStreamDefaultController | null = null;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(c) {
      controller = c;
    },
  });

  function emit(event: StreamEvent) {
    if (controller) {
      controller.enqueue(encoder.encode(encodeSSE(event)));
    }
  }

  function close() {
    if (controller) {
      controller.close();
      controller = null;
    }
  }

  return { stream, emit, close };
}
