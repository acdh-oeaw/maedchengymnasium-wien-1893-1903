# Mädchengymnasium Vienna [1893-1903]



* data is fetched from https://github.com/acdh-oeaw/dse-static-data
* build with [DSE-Static-Cookiecutter](https://github.com/acdh-oeaw/dse-static-cookiecutter)

## initial (one time) setup



* run `./shellscripts/fetch_data.sh`
* run `ant`

The fetch script downloads the master CSV and data dictionary from the
[OSF data component](https://osf.io/8ezcg/) into `data/datasets/`.
These downloads do not yet replace the example data used by the explorer.

> [!NOTE]
> The `build.xml` triggered by the `ant` command presumes the following folder-file structure in the data repo:
>
> ```shell
> data/
> ├── editions/
> │   ├── *.xml
> │   ├── *.xml
> │   └── *.xml
> ├── indices/
> │   ├── listbibl.xml
> │   ├── listorg.xml
> │   ├── listperson.xml
> │   └── listplace.xml
> └── meta/
>     └── about.xml
> ```
>
> Otherwise, modify the relevant lines of the `build.xml`.

## set up GitHub repo

* create a public, new, and empty (without README, .gitignore, license) GitHub repo https://github.com/acdh-oeaw/maedchengymnasium-wien-1893-1903
* run `git init` in the root folder of your application maedchengymnasium-wien-1893-1903
* execute the commands described under `…or push an existing repository from the command line` in your new created GitHub repo https://github.com/acdh-oeaw/maedchengymnasium-wien-1893-1903

## start dev server

* `cd html/`
* `uv run -m http.server`
* go to [http://0.0.0.0:8000/](http://0.0.0.0:8000/)

## Data explorer

The explorer uses `html/data/explorer.json`. It currently contains a few example
records, not the complete school-record dataset. Replace `records` with the
project data and set `example` to `false` when the complete dataset is ready.
Each record uses the table's column names (for example `FirstName`, `LastName`,
`Year`, and `ID`); use the starting year in `Year`, such as `1897-98`.
Optional `latitude` and `longitude` fields locate an address on the map;
`thumbnail_url` and `image_url` supply images in the gallery on `toc.html`.
The gallery links back to the corresponding pupil in the data explorer.
Records sharing an `ID` are treated as the same pupil. Missing coordinates and
images are not invented.

The filtered CSV contains the displayed table columns; the full CSV contains
all fields in the loaded file. The digitized-object ZIP is not available in
this static version. Serve the site over HTTP as above so the browser can load
the data file; the map tiles and linked images also require network access.

## publish as GitHub Page

* go to https://github.com/acdh-oeaw/maedchengymnasium-wien-1893-1903/actions/workflows/build.yml
* click the `Run workflow` button

## Python scripting

The project uses [uv](https://docs.astral.sh/uv/), as Python package and project manager.

## dockerize your application

* To build the image run: `docker build -f docker/Dockerfile -t maedchengymnasium-wien-1893-1903 .`
* To run the container: `docker run -p 80:80 --rm --name maedchengymnasium-wien-1893-1903 maedchengymnasium-wien-1893-1903`

## Licenses

This project is released under the [MIT License](LICENSE)

### third-party JavaScript libraries

The code for all third-party JavaScript libraries used is included in the `html/vendor` folder, their respective licenses can be found either in a `LICENSE.txt` file or directly in the header of the `.js` file

### SAXON-HE

The projects also includes Saxon-HE, which is licensed separately under the Mozilla Public License, Version 2.0 (MPL 2.0). See the dedicated [LICENSE.txt](saxon/notices/LICENSE.txt)
