const colorPattern =
  /(?:#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|\b(?:rgba?|hsla?)\s*\()/i;

const presentation = new Set(
  "gap rowGap columnGap padding m mt mb ml mr ms me mis mie mx my p pt pb pl pr ps pe pis pie px py bd bdrs bg c opacity ff fz fw lts ta lh fs tt td w miw maw h mih mah bgsz bgp bgr bga pos top left bottom right inset display flex sx css vars style styles".split(
    " ",
  ),
);
const dimensionProps = new Set(["size"]);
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
const styleProps = new Set([
  "style",
  "styles",
  "classNames",
  "className",
  "css",
]);
const inlineStyleNodes = new Set([
  "ObjectExpression",
  "ArrayExpression",
  "Literal",
  "TemplateLiteral",
  "NewExpression",
  "TaggedTemplateExpression",
]);
const styleModulePattern = /\.module\.css$/;
const bannedIconPackage =
  /^(?:react-icons(?:\/.*)?|@tabler\/icons-react(?:\/.*)?|@heroicons\/react(?:\/.*)?|@phosphor-icons\/react(?:\/.*)?|@fortawesome\/.*|@radix-ui\/react-icons(?:\/.*)?|feather-icons)$/;
const hasLetter = (value) => /\p{L}/u.test(value);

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
      colorRole:
        "Use a semantic color from uiTokens.colors or the product theme.",
      rawColor:
        "Use a Mantine theme color token or project CSS variable instead of hardcoded color {{value}}.",
      inlineStyle:
        "Inline styles are prohibited. Move style values into a *.module.css file and import them.",
      styleOutsideModule:
        "Style-bearing prop {{name}} must reference a value imported from a *.module.css file.",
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
    const styleModuleBindings = new Set();
    function imported(node) {
      let scope = context.sourceCode.getScope(node);
      while (scope) {
        const variable = scope.set.get(node.name);
        if (variable)
          return (
            variable.defs[0]?.type === "ImportBinding" &&
            styleModuleBindings.has(variable.defs[0].name)
          );
        scope = scope.upper;
      }
      return false;
    }

    function methodCall(node, name) {
      return (
        node.type === "CallExpression" &&
        node.callee.type === "MemberExpression" &&
        !node.callee.computed &&
        node.callee.property.name === name &&
        node.arguments.length === 1
      );
    }
    // Mantine slot names map to CSS Module classes. No values, spreads or JS styles.
    function moduleSlots(node) {
      return (
        node?.type === "ObjectExpression" &&
        node.properties.length > 0 &&
        node.properties.every(
          (p) =>
            p.type === "Property" &&
            p.kind === "init" &&
            !p.computed &&
            p.key.type === "Identifier" &&
            p.value.type === "MemberExpression" &&
            !p.value.computed &&
            p.value.object.type === "Identifier" &&
            imported(p.value.object),
        )
      );
    }
    function composedClasses(node) {
      if (!methodCall(node, "join") || node.arguments[0].value !== " ")
        return false;
      let list = node.callee.object;
      if (methodCall(list, "filter") && list.arguments[0].name === "Boolean")
        list = list.callee.object;
      return (
        list.type === "ArrayExpression" &&
        list.elements.length > 0 &&
        list.elements.every((item) =>
          item?.type === "ConditionalExpression" && item.alternate.value === ""
            ? allowedStyleExpression(item.consequent)
            : allowedStyleExpression(item),
        )
      );
    }
    function allowedStyleExpression(expression) {
      if (!expression) return false;
      switch (expression.type) {
        case "Identifier":
          return imported(expression);
        case "MemberExpression":
          return allowedStyleExpression(expression.object);
        case "ConditionalExpression":
          return (
            allowedStyleExpression(expression.consequent) &&
            allowedStyleExpression(expression.alternate)
          );
        case "LogicalExpression":
          return (
            expression.operator === "&&" &&
            allowedStyleExpression(expression.right)
          );
        case "TSAsExpression":
        case "TSSatisfiesExpression":
        case "TSNonNullExpression":
          return allowedStyleExpression(expression.expression);
        default:
          return false;
      }
    }

    function checkColor(node) {
      if (!node) return;
      switch (node.type) {
        case "JSXExpressionContainer":
        case "TSAsExpression":
        case "TSSatisfiesExpression":
          return checkColor(node.expression);
        case "ConditionalExpression":
          checkColor(node.consequent);
          return checkColor(node.alternate);
        case "LogicalExpression":
          if (node.operator !== "&&") checkColor(node.left);
          return checkColor(node.right);
        case "Literal":
        case "TemplateLiteral":
          // The general string check already handles hex and rgb literals.
          if (node.value !== null && !colorPattern.test(node.value ?? ""))
            context.report({ node, messageId: "colorRole" });
      }
    }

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
        if (styleModulePattern.test(source)) {
          for (const specifier of node.specifiers) {
            if (specifier.local?.name) {
              styleModuleBindings.add(specifier.local);
            }
          }
        }
        if (source !== "lucide-react" && bannedIconPackage.test(source)) {
          context.report({
            node,
            messageId: "disallowedIcon",
            data: { value: source },
          });
        }
        if (/^motion(?:\/.*)?$/.test(source)) motionImports.push(node);
      },
      AssignmentExpression(node) {
        let target = node.left;
        while (target.type === "MemberExpression") {
          if (
            (target.computed ? target.property.value : target.property.name) ===
            "style"
          ) {
            context.report({ node, messageId: "inlineStyle" });
            break;
          }
          target = target.object;
        }
      },
      CallExpression(node) {
        const callee = node.callee;
        const method = callee.computed
          ? callee.property?.value
          : callee.property?.name;
        if (
          (method === "setAttribute" &&
            node.arguments[0]?.value?.toLowerCase?.() === "style") ||
          (method === "setProperty" &&
            callee.object?.property?.name === "style")
        ) {
          context.report({ node, messageId: "inlineStyle" });
        }
        if (callee.name === "createElement" || method === "createElement") {
          const props = node.arguments[1];
          if (
            node.arguments[0]?.value === "style" ||
            (props &&
              props.type !== "ObjectExpression" &&
              props.value !== null &&
              props.name !== "undefined")
          ) {
            context.report({ node, messageId: "inlineStyle" });
            return;
          }
        }
        if (
          (callee.name === "createElement" || method === "createElement") &&
          node.arguments[1]?.type === "ObjectExpression"
        ) {
          for (const prop of node.arguments[1].properties) {
            if (
              prop.type === "SpreadElement" ||
              presentation.has(prop.key?.name ?? prop.key?.value)
            )
              context.report({ node: prop, messageId: "inlineStyle" });
            else if ((prop.key?.name ?? prop.key?.value) === "color")
              checkColor(prop.value);
          }
        }
      },
      JSXOpeningElement(node) {
        if (node.name.name === "style")
          context.report({ node, messageId: "inlineStyle" });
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
      JSXSpreadAttribute(node) {
        if (
          node.argument.type === "Identifier" &&
          node.argument.name === "mantineHtmlProps" &&
          node.parent.name.name === "html"
        )
          return;
        context.report({ node, messageId: "inlineStyle" });
      },
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") return;
        const name = node.name.name;
        if (presentation.has(name)) {
          context.report({ node, messageId: "inlineStyle" });
          return;
        }
        if (styleProps.has(name)) {
          const expression =
            node.value?.type === "JSXExpressionContainer"
              ? node.value.expression
              : node.value;
          if (expression?.type === "JSXEmptyExpression") return;
          if (name === "classNames" && moduleSlots(expression)) return;
          if (inlineStyleNodes.has(expression?.type)) {
            context.report({ node, messageId: "inlineStyle" });
          } else if (
            !allowedStyleExpression(expression) &&
            !(name === "className" && expression && composedClasses(expression))
          ) {
            context.report({
              node,
              messageId: "styleOutsideModule",
              data: { name },
            });
          }
          return;
        }
        if (name === "color") return checkColor(node.value);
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
