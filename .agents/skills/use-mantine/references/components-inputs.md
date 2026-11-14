# Inputs and Selection Components

Use [catalog](catalog.md#core) for every individual API/Styles page, and
[all-inputs form examples](upstream/form-all-inputs.md) when connecting Mantine Form.

## Choose by data contract

| Components | Important contract |
| --- | --- |
| TextInput, Textarea, PasswordInput | Native event-based changes; label, name, autocomplete and password visibility behavior. |
| Input, Input.Wrapper, Fieldset | Low-level input framing or grouping; prefer ready-made labeled inputs unless building a custom input. |
| NumberInput | onChange yields number or string, including empty/intermediate/large numeric representations. Don't coerce every keystroke to zero. |
| JsonInput | Editing JSON text with validity/formatting UI; submission still requires parsing and validating the domain structure. |
| MaskInput | Formatted entry with mask/raw/completeness semantics; a complete mask is not proof of domain validity. |
| PhoneInput | Country-aware phone entry; read value/output and country metadata before storing or validating it. |
| Mentions | Textarea suggestions with a markup representation; display text and stored mention identity are different values. |
| Checkbox, Switch | Boolean checked/defaultChecked; onChange reads currentTarget.checked. Grouped Checkbox uses its group's array contract. |
| Radio, Chip | Exclusive radio group or inline chips; Chip.Group supports single/multiple modes with different value shapes. |
| Slider, RangeSlider, AngleSlider | Scalar, two-ended interval or angle; label handles and distinguish continuous change from committed change. |
| Rating, PinInput | Rating semantics/keyboard or segmented code entry; don't treat a multi-character code as a number if leading zeroes matter. |
| ColorInput, ColorPicker, AlphaSlider, HueSlider, ColorSwatch | String color formats and color-channel controls; swatches need names if interactive. |
| FileInput, FileButton | File/null versus File[] depending on multiple mode; browser files, not native file paths. Reset hidden input when needed for reselecting the same file. |

Key sources: [NumberInput](upstream/core-number-input.md), [Input](upstream/core-input.md),
[MaskInput](upstream/core-mask-input.md), [PhoneInput](upstream/core-phone-input.md),
[Mentions](upstream/core-mentions.md), [FileButton](upstream/core-file-button.md).

## Select-family decision table

| Component | Select when |
| --- | --- |
| NativeSelect | Native select behavior is sufficient; its change callback is a DOM event. |
| Select | One predefined option; current consulted source is generic over primitive values, with Value or null and a selected-option callback argument. Older versions may require string values. |
| MultiSelect | Multiple predefined options; current consulted source supports Value[] over primitive values. Choose a consistent ID type and search/selection limits. |
| Autocomplete | Free text with suggestions, not a strict option-ID select. |
| TagsInput | Free-entry string tags, including values absent from suggestions. |
| Combobox | Custom search/filter/render/select behavior beyond ready-made controls. Own store/events and keyboard option state deliberately. |
| ComboboxPopover | Combobox dropdown attached to a button-like trigger; read target/ref and selection contract. |
| PillsInput, Pill | Low-level custom multi-value input and removable value presentation. |
| Cascader | Select a path through hierarchical columns. |
| TreeSelect | Hierarchical options displayed as a tree. |

Sources: [Select](upstream/core-select.md), [MultiSelect](upstream/core-multi-select.md),
[Combobox](upstream/core-combobox.md), [Cascader](upstream/core-cascader.md),
[TreeSelect](upstream/core-tree-select.md).

Use a consistent ID type for Select/MultiSelect and map to domain data at a clear boundary.
String IDs are a portable project choice, not a universal current library restriction.
The consulted source supports generic primitive values (including number/boolean);
inspect installed types before using them. Do not mix IDs such as 1 and '1' in one
dataset: internal option lookup stringifies keys. See [verified contracts](api-contracts.md).
Labels can change with locale; IDs should not. Search text and selected value have
separate state. For async options, handle loading, failure, no results, stale queries
and preservation of selected labels. Limits/filter functions are not automatically
virtualization. Read custom option rendering requirements before replacing a default
row and accidentally removing keyboard/ARIA behavior.

## Form and accessibility integration

Set a visible label or explicit accessible name; placeholder alone is insufficient.
Keep description/error associations and mark required inputs appropriately. A visual
asterisk alone does not validate. Match nullable/empty defaults from the beginning.

With Mantine Form use getInputProps and form.key in uncontrolled mode; boolean inputs
need `{ type: 'checkbox' }`. With RHF use Controller/useController for value-based
components (Select, NumberInput, dates) and forward field ref/onBlur/error deliberately.
Don't register a controlled component twice or run two independent form owners.
For files, revoke preview object URLs and implement upload/native save separately.
