import type { GeneratedScript } from '../types';

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function formatScriptAsMarkdown(script: GeneratedScript): string {
  const lines: string[] = [
    `# ${script.title}`,
    `${script.durationSeconds}s · ${script.platform} · ${script.language}`,
    '',
    `## Opening Hook (${script.openingHook.timeRange})`,
    `- Visual: ${script.openingHook.visual}`,
    `- On-Screen Text: ${script.openingHook.onScreenText}`,
    `- Voiceover: "${script.openingHook.voiceover}"`,
    '',
  ];

  for (const scene of script.scenes) {
    lines.push(`## Scene ${scene.sceneNumber} (${scene.timeRange})`);
    lines.push(`- Visual: ${scene.visual}`);
    lines.push(`- On-Screen Text: ${scene.onScreenText}`);
    lines.push(`- Voiceover: "${scene.voiceover}"`);
    if (scene.cameraOrEditingNote) {
      lines.push(`- Edit Note: ${scene.cameraOrEditingNote}`);
    }
    lines.push('');
  }

  lines.push(`## Ending CTA (${script.endingCta.timeRange})`);
  lines.push(`- Visual: ${script.endingCta.visual}`);
  lines.push(`- On-Screen Text: ${script.endingCta.onScreenText}`);
  lines.push(`- Voiceover: "${script.endingCta.voiceover}"`);
  lines.push('');
  lines.push(`## Production Notes`);
  lines.push(script.productionNotes);
  lines.push('');
  lines.push(`## Caption`);
  lines.push(script.quickCaption);
  lines.push('');
  lines.push(`## Hashtags`);
  lines.push(script.quickHashtags.join(' '));

  return lines.join('\n');
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}
