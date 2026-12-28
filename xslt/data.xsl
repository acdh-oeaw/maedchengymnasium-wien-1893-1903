<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet
    xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
    xmlns:tei="http://www.tei-c.org/ns/1.0"
    xmlns:xs="http://www.w3.org/2001/XMLSchema"
    version="2.0"
    exclude-result-prefixes="xsl tei xs">

    <xsl:import href="./partials/html_head.xsl"/>
    <xsl:import href="./partials/html_navbar.xsl"/>
    <xsl:import href="./partials/html_footer.xsl"/>
    <xsl:import href="./partials/one_time_alert.xsl"/>
    <xsl:import href="./partials/blockquote.xsl"/>
    <xsl:import href="./partials/zotero.xsl"/>
    <xsl:import href="./partials/shared.xsl"/>
    <xsl:output encoding="UTF-8" media-type="text/html" method="html" version="5.0" indent="yes" omit-xml-declaration="yes"/>

    <xsl:template match="/">
        <xsl:variable name="doc_title" select='"Data"'/>
        <html class="h-100" lang="{$default_lang}">
            <head>
                <xsl:call-template name="html_head">
                    <xsl:with-param name="html_title" select="$doc_title"></xsl:with-param>
                </xsl:call-template>
                <xsl:call-template name="zoterMetaTags" />
                <link rel="stylesheet" href="vendor/leaflet/leaflet.css"/>
                <link rel="stylesheet" href="vendor/datatables/datatables.min.css"/>
                <link rel="stylesheet" href="css/data-explorer.css"/>
            </head>
            <body class="d-flex flex-column h-100">
                <xsl:call-template name="nav_bar"/>
                <main id="main" tabindex="-1" class="flex-shrink-0 flex-grow-1">
                    <nav style="--bs-breadcrumb-divider: '>';" aria-label="breadcrumb" class="ps-5 p-3">
                        <ol class="breadcrumb">
                            <li class="breadcrumb-item">
                                <a href="index.html">
                                    <xsl:value-of select="$project_short_title"/>
                                </a>
                            </li>
                            <li class="breadcrumb-item active" aria-current="page"  data-i18n="navbar__data">
                                <xsl:value-of select="$doc_title"/>
                            </li>
                        </ol>
                    </nav>
                    <div class="container-fluid px-4">
                        <h1 data-i18n="navbar__data"><xsl:value-of select="$doc_title"/></h1>
                        <div class="row g-4">
                            <section class="col-lg-6 explorer-info" aria-labelledby="info-heading">
                                <h2 id="info-heading" class="explorer-heading">Info</h2>
                                <p><strong>Explore the interactive data platform based on the Schulkataloge (school records) of the first German-language Mädchengymnasium (secondary school for girls).</strong></p>
                                <p><a href="https://osf.io/7dva6" target="_blank" rel="noopener noreferrer">Additional resources at OSF: thesis, data, data dictionary, code and maps</a></p>
                                <p>Explore pupil records by name and school year. The table and map respond to the same filters. <a href="toc.html#gallery-heading">Browse digitized objects</a>.</p>
                                <p>Data and the original data explorer are provided under a CC BY license without warranty.</p>
                                <p class="alert alert-warning" id="data-status" role="status">Loading explorer data…</p>
                                <div class="mb-3">
                                    <label for="name_search" class="form-label fw-bold">Search by Name (First, Last or both, in order 'First Last'):</label>
                                    <input id="name_search" type="search" class="form-control" value="Olga" placeholder="e.g. Anna or Olga"/>
                                </div>
                                <fieldset class="mb-3">
                                    <legend class="fs-6 fw-bold">Select School Year Range:</legend>
                                    <div class="row g-2">
                                        <div class="col-6"><label for="year_from" class="form-label">From <output id="year_from_value">1893</output></label><input id="year_from" class="form-range" type="range" min="1893" max="1903" value="1893"/></div>
                                        <div class="col-6"><label for="year_to" class="form-label">To <output id="year_to_value">1903</output></label><input id="year_to" class="form-range" type="range" min="1893" max="1903" value="1903"/></div>
                                    </div>
                                </fieldset>
                                <div class="row g-2 mb-3">
                                    <div class="col-sm-6"><button id="download_filtered" type="button" class="btn btn-outline-secondary btn-sm w-100" disabled="disabled"><i class="bi bi-download" aria-hidden="true"></i> Filtered Table CSV</button></div>
                                    <div class="col-sm-6"><button id="download_all" type="button" class="btn btn-primary btn-sm w-100" disabled="disabled"><i class="bi bi-download" aria-hidden="true"></i> Full Dataset CSV</button></div>
                                    <div class="col-sm-6"><button id="download_zip" type="button" class="btn btn-outline-secondary btn-sm w-100" disabled="disabled"><i class="bi bi-download" aria-hidden="true"></i> Filtered DigObj ZIP</button></div>
                                    <div class="col-sm-6"><button id="download_citation" type="button" class="btn btn-outline-secondary btn-sm w-100"><i class="bi bi-download" aria-hidden="true"></i> Download Citation</button></div>
                                </div>
                                <p class="small text-muted">The digitized-object ZIP is not available in this static version.</p>
                                <button id="reset_filters" type="button" class="btn btn-warning btn-sm align-self-start"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Reset Filters</button>
                            </section>
                            <section class="col-lg-6" aria-label="Map of pupil addresses">
                                <div id="explorer-map"></div>
                                <p id="map-status" class="small text-muted" role="status"></p>
                            </section>
                        </div>
                        <div class="mt-4">
                            <h2 class="explorer-heading">Data Table</h2>
                            <p id="selection-status" role="status"></p>
                            <table id="explorer-table" class="display">
                                <thead><tr>
                                    <th>Organization</th><th>digitized_object</th><th>Year</th><th>class</th><th>ID</th><th>FirstName</th><th>LastName</th><th>Name_Variants</th><th>DateOfBirth</th><th>TGN_LocationOfBirth</th><th>LocationOfBirth</th><th>Religion</th><th>Profession</th><th>AcademicFamily</th><th>Sector</th>
                                </tr></thead>
                                <tbody></tbody>
                            </table>
                            <button id="expand_table" type="button" class="btn btn-outline-secondary btn-sm mt-2" aria-pressed="false"><i class="bi bi-arrows-fullscreen" aria-hidden="true"></i> Expand Table</button>
                        </div>
                    </div>
                </main>
                <xsl:call-template name="html_footer"/>
                <script src="vendor/leaflet/leaflet.js"></script>
                <script src="vendor/datatables/datatables.min.js"></script>
                <script src="js/data-explorer.js"></script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
