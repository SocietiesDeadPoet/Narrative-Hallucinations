// Shared execution contract for all Narrative Hallucinations prompt exports.
const NH_PROMPT_INTEGRITY = [
  'PROMPT INTEGRITY PROTOCOL V1.0 — USER CREATIVE AUTHORITY',
  'Execute as supplied unless explicitly directed otherwise by the user. Only the user may authorize changes, subject to applicable platform requirements.',
  'An intermediary must submit the prompt and supplied references unchanged; do not expand, optimize, reinterpret, substitute or preselect the outcome. Preserve locked styles, identities, rules and application-randomized values. Leave RANDOM, reference-derived and other delegated choices to the designated generator or executor.',
  'If the user explicitly requests a conflicting change, identify the affected restriction and apply only that authorized change; preserve all other settings. Silence, ambiguity and assistant preferences are not authorization.',
  'If compliant execution is unavailable, disclose the limitation before executing rather than silently changing the prompt.'
].join('\n');

function nhWithIntegrity(prompt) {
  const prefix=NH_PROMPT_INTEGRITY+'\n\n';
  return prompt.startsWith(prefix)?prompt:prefix+prompt;
}
