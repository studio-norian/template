const colorPattern =
  /(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(?:rgba?|hsla?)\s*\()/i;

const spacingProps = new Set([
  "gap",
  "rowGap",
  "columnGap",
  "p",
  "px",
  "py",
  "pt",
  "pb",
  "pl",
  "pr",
  "m",
  "mx",
  "my",
  "mt",
  "mb",
  "ml",
  "mr",
]);
const spacingTokens = new Set(["xxs", "xs", "sm", "md", "lg", "xl", "auto"]);
const dimensionProps = new Set(["w", "miw", "maw", "h", "mih", "mah", "size"]);
const absoluteLength = /^-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|pt)?$/i;
const copyProps = new Set([
  "label",
  "title",
  "description",
  "placeholder",
  "helperText",
  "alt",
  "aria-label",
  "aria-description",
  "aria-placeholder",
  "aria-roledescription",
  "aria-valuetext",
]);
const bannedIconPackage =
  /^(?:react-icons(?:\/.*)?|@tabler\/icons-react(?:\/.*)?|@heroicons\/react(?:\/.*)?|@phosphor-icons\/react(?:\/.*)?|@fortawesome\/.*|@radix-ui\/react-icons(?:\/.*)?|feather-icons)$/;
const hasLetter = (value) => /\p{L}/u.test(value);

function inspectSpacingValue(value, report) {
  if (!value) return;
  if (value.type === "Literal") {
    if (typeof value.value === "number") {
      report(String(value.value));
    } else if (
      typeof value.value === "string" &&
      !spacingTokens.has(value.value.trim())
    ) {
      report(value.value);
    }
    return;
  }
  if (value.type === "TemplateLiteral") {
    if (value.expressions.length === 0) {
      const text = value.quasis
        .map((quasi) => quasi.value.cooked ?? quasi.value.raw)
        .join("");
      if (!spacingTokens.has(text.trim())) report(text);
    } else {
      report("template literal");
    }
    return;
  }
  if (value.type === "JSXExpressionContainer") {
    inspectSpacingValue(value.expression, report);
    return;
  }
  if (value.type === "ObjectExpression") {
    for (const property of value.properties) {
      if (property.type === "Property") {
        inspectSpacingValue(property.value, report);
      } else {
        report("spread expression");
      }
    }
    return;
  }
  if (
    value.type === "UnaryExpression" &&
    (value.operator === "-" || value.operator === "+")
  ) {
    inspectSpacingValue(value.argument, report);
    return;
  }
  if (value.type === "ConditionalExpression") {
    inspectSpacingValue(value.consequent, report);
    inspectSpacingValue(value.alternate, report);
    return;
  }
  if (value.type === "BinaryExpression" || value.type === "CallExpression") {
    report("computed expression");
  }
}

function inspectDimensionValue(value, report) {
  if (!value) return;
  if (value.type === "Literal") {
    if (typeof value.value === "number") {
      report(String(value.value));
    } else if (
      typeof value.value === "string" &&
      absoluteLength.test(value.value.trim())
    ) {
      report(value.value);
    }
    return;
  }
  if (value.type === "TemplateLiteral") {
    if (value.expressions.length === 0) {
      const text = value.quasis
        .map((quasi) => quasi.value.cooked ?? quasi.value.raw)
        .join("");
      if (absoluteLength.test(text.trim())) report(text);
    } else {
      report("template literal");
    }
    return;
  }
  if (value.type === "JSXExpressionContainer") {
    inspectDimensionValue(value.expression, report);
    return;
  }
  if (value.type === "ObjectExpression") {
    for (const property of value.properties) {
      if (property.type === "Property") {
        inspectDimensionValue(property.value, report);
      } else {
        report("spread expression");
      }
    }
    return;
  }
  if (
    value.type === "UnaryExpression" &&
    (value.operator === "-" || value.operator === "+")
  ) {
    inspectDimensionValue(value.argument, report);
    return;
  }
  if (value.type === "ConditionalExpression") {
    inspectDimensionValue(value.consequent, report);
    inspectDimensionValue(value.alternate, report);
    return;
  }
  if (value.type === "BinaryExpression" || value.type === "CallExpression") {
    report("computed expression");
  }
}

function copyLiteral(value) {
  if (!value) return null;
  if (value.type === "Literal") {
    return typeof value.value === "string" && hasLetter(value.value)
      ? value.value
      : null;
  }
  if (value.type === "TemplateLiteral" && value.expressions.length === 0) {
    const text = value.quasis
      .map((quasi) => quasi.value.cooked ?? quasi.value.raw)
      .join("");
    return hasLetter(text) ? text : null;
  }
  if (value.type === "JSXExpressionContainer") {
    return copyLiteral(value.expression);
  }
  return null;
}

// Keep UI source on Mantine theme values, project tokens, i18next copy and
// reduced-motion-safe primitives instead of hardcoded values.
export const designSystemRule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      rawColor:
        "Use a Mantine theme color token or project CSS variable instead of hardcoded color {{value}}.",
      inlineStyle:
        "Do not use inline style props in UI source; use Mantine props, theme tokens or project CSS. Document any providerless fallback with a local disable.",
      rawSpacing:
        "Use a Mantine spacing token instead of the raw spacing value {{value}}. Allowed tokens: xxs, xs, sm, md, lg, xl and auto for margins.",
      rawDimension:
        "Use a uiTokens value or relative layout value instead of the fixed dimension {{value}}.",
      hardcodedCopy:
        "Use i18next copy instead of hardcoding user-facing text {{value}}.",
      inlineSvg:
        "Use a Lucide icon or an asset file instead of inline SVG in UI source.",
      disallowedIcon:
        "Use lucide-react for icons instead of importing {{value}}.",
      motionReduced:
        "Motion usage must respect reduced motion with useReducedMotion or MotionConfig reducedMotion.",
    },
  },
  create(context) {
    const motionImports = [];

    function checkString(node, value) {
      if (typeof value === "string" && colorPattern.test(value)) {
        context.report({
          node,
          messageId: "rawColor",
          data: { value },
        });
      }
    }

    return {
      Literal(node) {
        if (typeof node.value === "string") checkString(node, node.value);
      },
      TemplateElement(node) {
        checkString(node, node.value.cooked ?? node.value.raw);
      },
      ImportDeclaration(node) {
        const source = node.source.value;
        if (typeof source !== "string") return;
        if (source !== "lucide-react" && bannedIconPackage.test(source)) {
          context.report({
            node,
            messageId: "disallowedIcon",
            data: { value: source },
          });
        }
        if (/^motion(?:\/.*)?$/.test(source)) motionImports.push(node);
      },
      JSXOpeningElement(node) {
        if (node.name.type === "JSXIdentifier" && node.name.name === "svg") {
          context.report({ node, messageId: "inlineSvg" });
        }
      },
      JSXText(node) {
        const text = node.value.trim();
        if (hasLetter(text)) {
          context.report({
            node,
            messageId: "hardcodedCopy",
            data: { value: JSON.stringify(text.slice(0, 40)) },
          });
        }
      },
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") return;
        const name = node.name.name;
        if (name === "style") {
          context.report({ node, messageId: "inlineStyle" });
          return;
        }
        if (spacingProps.has(name)) {
          inspectSpacingValue(node.value, (value) => {
            context.report({
              node,
              messageId: "rawSpacing",
              data: { value },
            });
          });
          return;
        }
        if (dimensionProps.has(name)) {
          inspectDimensionValue(node.value, (value) => {
            context.report({
              node,
              messageId: "rawDimension",
              data: { value },
            });
          });
          return;
        }
        if (copyProps.has(name)) {
          const value = copyLiteral(node.value);
          if (value) {
            context.report({
              node,
              messageId: "hardcodedCopy",
              data: { value: JSON.stringify(value.slice(0, 40)) },
            });
          }
        }
      },
      "Program:exit"(program) {
        if (!motionImports.length) return;
        const text = context.sourceCode.getText(program);
        if (
          text.includes("useReducedMotion") ||
          text.includes("reducedMotion")
        ) {
          return;
        }
        for (const node of motionImports) {
          context.report({ node, messageId: "motionReduced" });
        }
      },
    };
  },
};
