import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

export class ButtonSettings extends formattingSettings.Card {
  buttonText = new formattingSettings.TextInput({
    name: "buttonText",
    displayName: "Button text",
    value: "Download",
    placeholder: "Download",
  });

  fileName = new formattingSettings.TextInput({
    name: "fileName",
    displayName: "Filename",
    value: "export.csv",
    placeholder: "export.csv",
  });

  cssStyle = new formattingSettings.TextArea({
    name: "cssStyle",
    displayName: "CSS button formatting",
    value: "",
    placeholder: "/* Specific CSS for this button */\npadding: 3px;",
  });

  disableWhenEmpty = new formattingSettings.ToggleSwitch({
    name: "disableWhenEmpty",
    displayName: "Disable button when dataset is empty",
    value: true,
  });

  name: string = "button";
  displayName: string = "Button";
  slices = [this.fileName, this.buttonText, this.cssStyle, this.disableWhenEmpty];
}

export class VisualFormattingSettingsModel extends formattingSettings.Model {
  tableSettings = new ButtonSettings();
  cards = [this.tableSettings];
}
