// Skill bodies link the first mention of another skill so any host can open it:
// [how](../how/SKILL.md). Contract checks match the plain-name form, so they
// read skill text through this helper.

const SKILL_LINK = /\[(\/?[a-z0-9-]+)\]\((?:\.\.\/)+([a-z0-9-]+)\/SKILL\.md\)/g;

export function unlinkSkillMentions(text: string): string {
  return text.replace(SKILL_LINK, (match, label: string, name: string) =>
    label === name || label === `/${name}` ? `\`${label}\`` : match,
  );
}
