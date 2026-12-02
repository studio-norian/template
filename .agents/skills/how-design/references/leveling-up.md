# Leveling Up

Covers the "Leveling Up" conclusion of *Refactoring UI*: how to keep improving
design judgment after the rules are learned.

Read this when:

- You want to build taste rather than only apply checklists.
- You are teaching someone to design.
- You need a practice routine for design skills.
- You are reverse-engineering a well-designed interface.

## 1. Look for decisions you would not have made

When you see a design you admire, ask:

> "Did the designer do anything here that I never would have thought to do?"

The answer is often a small, unintuitive decision that creates disproportionate
polish. Examples from the book:

- Inverting the background color on a date picker.
- Positioning a button inside a text input instead of outside it.
- Using two different font colors in a single headline.
- Overlapping a card across a background transition.
- Using a solid shadow with no blur in a flat design.
- Giving overlapping images a background-colored border.

These are not random tricks. They are solutions to specific problems. When you
find one, ask:

1. What problem was this solving?
2. Why does it work perceptually?
3. Does the same problem exist in my interface?
4. Can I apply the principle without copying the surface?

## 2. Rebuild your favorite interfaces

The best way to notice the details that make a design feel polished is to
recreate it from scratch, without inspecting the original's developer tools.

When your version looks different, investigate why. You will discover rules
such as:

- Reduce line-height for headings.
- Add letter-spacing to uppercase text.
- Combine two shadows.
- Align mixed font sizes on the baseline.
- Use a max-width instead of a grid column.
- Soften an icon's color to balance its weight.
- Increase saturation at the ends of a color scale.

### A rebuild protocol

1. Choose one screen, not a whole product.
2. Screenshot it at a known width.
3. Rebuild it from scratch without copying code.
4. Compare side by side at the same scale.
5. List every visible difference.
6. Explain each difference with a principle, not "it looks better."
7. Rebuild once more with the principles applied.
8. Save the reusable technique in your own system.

Do not publish the rebuilt design as your own. The goal is practice and
analysis, not copying.

## 3. Build a practice habit

### Weekly teardown

- Pick one interface you use and admire.
- Identify its hierarchy, spacing scale, type scale, palette and elevation.
- Find one decision you would not have made.
- Write a short note: problem, technique, principle.

### Deliberate practice

- Rebuild a component with a constrained scale.
- Redesign a screen in grayscale first.
- Audit one screen with the checklist in this skill.
- Try a personality you would not normally choose.
- Take a bad stock photo and make text readable over it.
- Create a five-step elevation system and apply it consistently.

### Teach it

Explaining a principle exposes gaps. Write the rule, a counterexample and the
user consequence. If you cannot explain why a technique works, you are copying a
surface pattern, not learning design.

## 4. Keep the principles, question the defaults

The book's values are starting points, not universal laws. Type trends, screen
sizes, accessibility standards and design tools change. Keep the underlying
principles:

- Hierarchy before decoration.
- Constraints before endless choice.
- Space before more elements.
- Readability before stylistic novelty.
- Meaningful depth before realistic effects.
- Systems before one-offs.
- User consequences before personal taste.

Then adapt the surface to the product, platform and audience.

## Leveling-Up Checklist

- [ ] I can name one decision in a favorite interface that I would not have
      made.
- [ ] I can explain why it works in terms of perception or user need.
- [ ] I have rebuilt a screen without copying its code.
- [ ] I have compared my rebuild side by side and listed the differences.
- [ ] I have extracted at least one reusable principle from the exercise.
- [ ] I have applied that principle to my own work.
- [ ] I am updating my defaults as I learn, not defending them.

## Related References

- [Audit playbook](audit-playbook.md) for structured critique.
- [Process and personality](process-and-personality.md) for building a
  personal system.
- [Component recipes](component-recipes.md) for applying principles to real
  surfaces.
