import { describe, expect, it } from "vitest";
import {
  activeDesignStyle,
  designStyleIds,
  designStyleProfiles,
} from "@/styles/style-profiles";
import { createAppTheme, theme, uiTokens } from "@/styles/theme";

describe("design style profiles", () => {
  it("defines a complete profile for every registered id", () => {
    expect(new Set(designStyleIds).size).toBe(designStyleIds.length);
    expect(designStyleIds).toContain(activeDesignStyle);
    for (const id of designStyleIds) {
      const profile = designStyleProfiles[id];
      expect(profile.id).toBe(id);
      expect(profile.personality).toHaveLength(3);
      expect(profile.summary.length).toBeGreaterThan(0);
      expect(profile.guidance.length).toBeGreaterThan(0);
    }
  });

  it("derives theme tokens and card defaults from the selected profile", () => {
    for (const id of designStyleIds) {
      const profile = designStyleProfiles[id];
      const configured = createAppTheme(id);
      expect(configured.primaryColor).toBe(profile.primaryColor);
      expect(configured.primaryShade).toEqual(profile.primaryShade);
      expect(configured.defaultRadius).toBe(profile.defaultRadius);
      expect(configured.fontFamily).toContain(profile.fontFamily.split(",")[0]);
      expect(configured.headings?.fontWeight).toBe(profile.headingWeight);
      expect(configured.components?.Card?.defaultProps?.withBorder).toBe(
        profile.card.withBorder,
      );
      if (profile.card.shadow) {
        expect(configured.components?.Card?.defaultProps?.shadow).toBe(
          profile.card.shadow,
        );
      } else {
        expect(
          configured.components?.Card?.defaultProps?.shadow,
        ).toBeUndefined();
      }
    }
  });

  it("exports the active profile theme and shared ui tokens", () => {
    expect(theme.primaryColor).toBe(
      designStyleProfiles[activeDesignStyle].primaryColor,
    );
    expect(uiTokens.icons.control).toBe(16);
    expect(uiTokens.motion.normal).toBe(250);
  });
});
