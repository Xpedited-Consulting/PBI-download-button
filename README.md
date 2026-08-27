Download Button (Power BI Visual)
=================================
<p align="center">
  <img src="./docs/panel-1.png" alt="Download Button visual on a report canvas" width="49%" />
  <img src="./docs/panel-2.png" alt="Download Button visual format settings" width="49%" />
</p>

**Export filtered Power BI data to CSV with a visible, customizable download button.** Add fields to the visual like you would with any other Power BI visual, and the current filtered data is downloaded when the user clicks the button.

Support
-------

For questions or bug reports, open a new issue on [GitHub](https://github.com/Xpedited-Consulting/PBI-download-button/issues).  
Describe the problem, the steps needed to reproduce it, and include screenshots or error details if possible.

Overview
--------

Power BI normally places **Export data** inside the visual header's **More options (...)** menu. This visual provides the same type of action as a visible button on the report canvas.

The **Download Button** visual offers:

- **One-click CSV export** from a visible report button

- **Filter-aware data**, reflecting the report, page, and visual filters applied to the visual

- **Configurable export fields**, controlled through the Dataset data role

- **Custom button text** and **filename**

- **Custom CSS styling** for the button

- **Empty-state handling**, with the option to disable the button when no rows are available

- **Exports of up to 30,000 rows**

- **An embedded-report integration example** for initiating the browser download from the host web page

This repository contains the complete source code, format settings, build scripts, visual assets, and an example integration for Power BI Embedded.

The visual is open source and free to use.

Screenshots
-----------

### Embedded download flow

![Power BI Embedded download flow](./docs/flow-diagram.png)

The custom visual can download files directly in Power BI Desktop and the Power BI service. In an embedded report, the host page can listen for a click on the visual, request its filtered CSV data, and start the browser download.

### Original export instructions

The repository also contains animations explaining Power BI's built-in **More options (...) → Export data** route:

- [English export animation](/docs/Export%20Data%20animation%20-%20English.svg)

- [Dutch export animation](/docs/Export%20Data%20animation%20-%20Dutch.svg)

These can be useful in organisations where custom visuals cannot be installed.

* * * * *

Prerequisites
-------------

Before you begin, make sure you have the following installed:

1. **Node.js and npm** (an LTS version is recommended)

2. **Power BI Visual Tools CLI** (`pbiviz`)

   Install it globally:

   ```bash
   npm install -g powerbi-visuals-tools
   ```

3. **Power BI Desktop** for importing and testing the visual locally

* * * * *

Installation
------------

### Install from AppSource

In Power BI Desktop or the Power BI service, open **Get more visuals → AppSource** and search for **Download button**.

### Import a packaged visual

If you have a packaged `.pbiviz` file:

1. Open a report in Power BI Desktop.

2. In the Visualizations pane, select **Import a visual from a file**.

3. Select the `.pbiviz` package.

4. Add the Download Button visual to the report canvas.

### Build from source

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Xpedited-Consulting/PBI-download-button.git
cd PBI-download-button
npm install
```

Create a package with:

```bash
npm run package
```

The generated `.pbiviz` package is written to the `dist` directory.

* * * * *

Usage in Power BI
-----------------

Once the visual is added to the report canvas, assign the fields to export and configure the button in the Format pane.

### Data Roles

#### Dataset (required)

- Add one or more columns or measures to include in the CSV export.

- The field display names become the CSV column headers.

- The order of the assigned fields determines the order of the CSV columns.

- Power BI supplies the data after applying the relevant report, page, and visual filters.

The visual receives a maximum of 30,000 rows. This limit is defined in `capabilities.json` and is consistent with the maximum used by the embedded `visual.exportData()` API.

* * * * *

### Format Settings

#### Button

- **Filename** (Text)

  - Sets the name of the downloaded CSV file.

  - Default: `export.csv`.

- **Button text** (Text)

  - Sets the label displayed inside the button.

  - Default: `Download`.

- **CSS button formatting** (Text Area)

  - Applies inline CSS declarations directly to the button.

  - Example:

    ```css
    padding: 8px 16px;
    color: white;
    background: #118dff;
    border: 0;
    border-radius: 4px;
    cursor: pointer;
    ```

  - Enter declarations only; do not wrap them in a selector or `<style>` element.

- **Disable button when dataset is empty** (Toggle)

  - When enabled, the button is disabled if the current filtered dataset contains no rows.

  - Default: On.

### Context menu and overlay use

- Right-click anywhere inside the visual bounds to open Power BI's context menu.

- The visual container has a transparent background, so it can be placed over another visual without adding an opaque panel.

- To try this behavior, import the latest `.pbiviz` into a report, add fields to **Dataset**, and then right-click anywhere inside the visual. The checked-in sample PBIX remains in its original Power BI-generated format.

* * * * *

How the export works
--------------------

When the button is clicked, the visual:

1. Reads the column display names and current rows supplied by Power BI.

2. Converts the table to comma-separated values, using an empty value for `null` cells.

3. Uses CRLF line endings to create the CSV content.

4. Passes the CSV to Power BI's custom visual [File Download API](https://learn.microsoft.com/en-us/power-bi/developer/visuals/file-download-api).

5. Requests a download using the configured filename.

The File Download API is privileged. The Power BI tenant administrator must allow custom visuals to download files, and Power BI asks the user to confirm that the visual is trusted before starting the download.

Power BI Embedded
-----------------

Microsoft documents the custom visual File Download API as supported only in Power BI Desktop and the Power BI service. For reports shown through Power BI Embedded, this repository includes [`example-embedded-script.js`](./docs/example-embedded-script.js) as an example host-page integration.

The script:

1. Gets a reference to the embedded Power BI report.

2. Listens for the report's `visualClicked` event.

3. Ignores clicks unless the clicked visual has the Download Button type identifier.

4. Retrieves the clicked visual from the active report page.

5. Calls `visual.exportData()` to retrieve the current filtered data as CSV.

6. Creates a browser download link with a filename based on the visual title and current date.

Add the script to the web page that hosts the embedded report after the Power BI client library and report embed have been initialized.

> **Important:** Microsoft currently lists custom visuals as unsupported by the embedded `visual.exportData()` API. This integration works in the implementation for which it was created, but it should be tested with your embedding method, authentication configuration, semantic model, and installed Power BI client version before production use.

If the page contains more than one embedded Power BI component, replace `powerbi.embeds?.[0]` with an explicit reference to the intended report.

Export permissions, row-level security, tenant settings, and the 30,000-row limit still apply. The integration provides a more visible download route; it does not bypass Power BI's data security.

* * * * *

Project Structure
-----------------

```text
PBI-download-button/
├── assets/
│   ├── appsource-icon.png              # AppSource listing icon
│   ├── icon-old.png                    # Previous visual icon
│   └── icon.png                        # Visual icon in the Visualizations pane
├── docs/
│   ├── example-embedded-script.js      # Power BI Embedded host-page example
│   ├── Example.pbix                    # Sample Power BI report
│   ├── Export Data animation - Dutch.svg
│   ├── Export Data animation - English.svg
│   ├── flow-diagram.png                # Power BI Embedded integration diagram
│   ├── panel-1.png                     # Visual overview panel
│   ├── panel-2.png                     # Format settings panel
│   ├── Screenshot-1 2.0.png            # Supporting screenshot
│   └── Screenshot-2 2.0.png            # Supporting screenshot
├── src/
│   ├── settings.ts                     # Format pane settings
│   ├── style/visual.less               # Legacy stylesheet location
│   └── visual.ts                       # CSV generation and button behaviour
├── style/
│   └── visual.less                     # Active visual stylesheet
├── capabilities.json                   # Data role, row limit, properties, and privileges
├── CHANGELOG.md                        # Release history
├── eslint.config.mjs                   # ESLint configuration
├── pbiviz.json                         # Visual metadata
├── package.json                        # Dependencies and npm scripts
├── package-lock.json                   # Locked dependency versions
├── tsconfig.json                       # TypeScript configuration
└── README.md
```

The `dist/` and `.tmp/` directories are generated locally by the packaging and development commands and are excluded from version control.

- **`pbiviz.json`**  
  Defines the visual name, GUID, version, API version, author, icon, and source paths.

- **`capabilities.json`**  
  Defines the Dataset data role, table data mapping, 30,000-row reduction limit, Button format properties, and required `ExportContent` privilege.

- **`src/settings.ts`**  
  Uses `powerbi-visuals-utils-formattingmodel` to define the filename, button text, inline CSS, and empty-dataset toggle shown in the Format pane.

- **`src/visual.ts`**  
  Creates the button, applies its settings, converts the current table data to CSV, and invokes the Power BI download service.

- **`style/visual.less`**  
  Contains the active stylesheet imported by the visual. The stylesheet under `src/style/` is retained for compatibility with the earlier layout.

- **`docs/example-embedded-script.js`**  
  Demonstrates how the host page of a Power BI Embedded report can respond to a click on the visual and initiate a CSV download.

- **`package.json`**  
  Defines the Power BI Visual API and formatting-model dependencies, TypeScript and ESLint development dependencies, and the build scripts.

* * * * *

Development
-----------

Install dependencies:

```bash
npm install
```

Start the Power BI visual development server:

```bash
npm run start
```

Run ESLint:

```bash
npm run lint
```

Create the `.pbiviz` package:

```bash
npm run package
```

* * * * *

Limitations
-----------

- The visual exports CSV only.

- The visual receives and exports a maximum of 30,000 rows.

- Direct file downloads require Power BI's privileged File Download API to be available and enabled by the tenant administrator.

- The File Download API is not supported directly in Power BI Embedded; the included host-page script is an integration workaround that must be validated for the target environment.

- The embedded `visual.exportData()` API is subject to Power BI export permissions and its own documented limitations.

License
-------

This project is open source, free to use, and declared under the MIT licence in `package.json`.
