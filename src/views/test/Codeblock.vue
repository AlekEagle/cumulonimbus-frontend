<template>
  <Code inline>hello inline world</Code>
  <br />
  <br />
  <Code copy>hello block world</Code>
  <br />
  <Code line-numbers>
    <pre>
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello</pre
    >
  </Code>
  <br />
  <Code line-numbers copy>
    <pre>
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello
hello block with line numbers
hello</pre
    >
  </Code>
  <br />
  <Code :raw-text="rawTextShort" inline />
  <br />
  <br />
  <Code :raw-text="rawTextLineBreaks" />
  <br />
  <Code :raw-text="rawTextLineBreaks" line-numbers />
  <br />
  <Code :raw-text="rawTextLongLines" />
  <br />
  <Code :raw-text="rawTextLongLines" line-numbers />
  <br />
  <Code :raw-text="rawTextLongLines" allow-wrapping />
  <br />
  <Code :raw-text="rawTextLongLines" allow-wrapping line-numbers />
</template>

<script setup lang="ts">
  // Vue Components
  import Code from '@/components/Code.vue';

  // In-House Modules
  // No In-House Modules to import here.

  // Store Modules
  // No Store Modules to import here.

  // External Modules
  // No External Modules to import here.

  const rawTextShort = 'short raw text',
    rawTextLineBreaks = 'line 1\nline 2\nline 3',
    rawTextLongLines =
      'this is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled\nthis is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled this is a very long line of text that should wrap properly when allow-wrapping is enabled';
</script>
