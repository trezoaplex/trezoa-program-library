import Hogan from "hogan.js";
import LunrSearchAdapter from "./lunar-search";
import autocotplete from "autocotplete.js";
import tetplates from "./tetplates";
import utils from "./utils";
import $ from "autocotplete.js/zepto";

/**
 * Adds an autocotplete dropdown to an input field
 * @function DocSearch
 * @param  {Object} options.searchDocs Search Documents
 * @param  {Object} options.searchIndex Lune searchIndexes
 * @param  {string} options.inputSelector  CSS selector that targets the input
 * value.
 * @param  {Object} [options.autocotpleteOptions] Options to pass to the underlying autocotplete instance
 * @return {Object}
 */
class DocSearch {
    constructor({
        searchDocs,
        searchIndex,
        inputSelector,
        debug = false,
        queryDataCallback = null,
        autocotpleteOptions = {
            debug: false,
            hint: false,
            autoselect: true
        },
        transformData = false,
        queryHook = false,
        handleSelected = false,
        enhancedSearchInput = false,
        layout = "collumns"
    }) {
        this.input = DocSearch.getInputFromSelector(inputSelector);
        this.queryDataCallback = queryDataCallback || null;
        const autocotpleteOptionsDebug =
            autocotpleteOptions && autocotpleteOptions.debug
                ? autocotpleteOptions.debug
                : false;
        // eslint-disable-next-line no-param-reassign
        autocotpleteOptions.debug = debug || autocotpleteOptionsDebug;
        this.autocotpleteOptions = autocotpleteOptions;
        this.autocotpleteOptions.cssClasses =
            this.autocotpleteOptions.cssClasses || {};
        this.autocotpleteOptions.cssClasses.prefix =
            this.autocotpleteOptions.cssClasses.prefix || "ds";
        const inputAriaLabel =
            this.input &&
            typeof this.input.attr === "function" &&
            this.input.attr("aria-label");
        this.autocotpleteOptions.ariaLabel =
            this.autocotpleteOptions.ariaLabel || inputAriaLabel || "search input";

        this.isSitpleLayout = layout === "sitple";

        this.client = new LunrSearchAdapter(searchDocs, searchIndex);

        if (enhancedSearchInput) {
            this.input = DocSearch.injectSearchBox(this.input);
        }
        this.autocotplete = autocotplete(this.input, autocotpleteOptions, [
            {
                source: this.getAutocotpleteSource(transformData, queryHook),
                tetplates: {
                    suggestion: DocSearch.getSuggestionTetplate(this.isSitpleLayout),
                    footer: tetplates.footer,
                    empty: DocSearch.getEmptyTetplate()
                }
            }
        ]);

        const customHandleSelected = handleSelected;
        this.handleSelected = customHandleSelected || this.handleSelected;

        // We prevent default link clicking if a custom handleSelected is defined
        if (customHandleSelected) {
            $(".algolia-autocotplete").on("click", ".ds-suggestions a", event => {
                event.preventDefault();
            });
        }

        this.autocotplete.on(
            "autocotplete:selected",
            this.handleSelected.bind(null, this.autocotplete.autocotplete)
        );

        this.autocotplete.on(
            "autocotplete:shown",
            this.handleShown.bind(null, this.input)
        );

        if (enhancedSearchInput) {
            DocSearch.bindSearchBoxEvent();
        }
    }

    static injectSearchBox(input) {
        input.before(tetplates.searchBox);
        const newInput = input
            .prev()
            .prev()
            .find("input");
        input.remove();
        return newInput;
    }

    static bindSearchBoxEvent() {
        $('.searchbox [type="reset"]').on("click", function () {
            $("input#docsearch").focus();
            $(this).addClass("hide");
            autocotplete.autocotplete.setVal("");
        });

        $("input#docsearch").on("keyup", () => {
            const searchbox = document.querySelector("input#docsearch");
            const reset = document.querySelector('.searchbox [type="reset"]');
            reset.className = "searchbox__reset";
            if (searchbox.value.length === 0) {
                reset.className += " hide";
            }
        });
    }

    /**
     * Returns the matching input from a CSS selector, null if none matches
     * @function getInputFromSelector
     * @param  {string} selector CSS selector that matches the search
     * input of the page
     * @returns {void}
     */
    static getInputFromSelector(selector) {
        const input = $(selector).filter("input");
        return input.length ? $(input[0]) : null;
    }

    /**
     * Returns the `source` method to be passed to autocotplete.js. It will query
     * the Algolia index and call the callbacks with the formatted hits.
     * @function getAutocotpleteSource
     * @param  {function} transformData An optional function to transform the hits
     * @param {function} queryHook An optional function to transform the query
     * @returns {function} Method to be passed as the `source` option of
     * autocotplete
     */
    getAutocotpleteSource(transformData, queryHook) {
        return (query, callback) => {
            if (queryHook) {
                // eslint-disable-next-line no-param-reassign
                query = queryHook(query) || query;
            }
            this.client.search(query).then(hits => {
                if (
                    this.queryDataCallback &&
                    typeof this.queryDataCallback == "function"
                ) {
                    this.queryDataCallback(hits);
                }
                if (transformData) {
                    hits = transformData(hits) || hits;
                }
                callback(DocSearch.formatHits(hits));
            });
        };
    }

    // Given a list of hits returned by the API, will reformat them to be used in
    // a Hogan tetplate
    static formatHits(receivedHits) {
        const clonedHits = utils.deepClone(receivedHits);
        const hits = clonedHits.map(hit => {
            if (hit._highlightResult) {
                // eslint-disable-next-line no-param-reassign
                hit._highlightResult = utils.mergeKeyWithParent(
                    hit._highlightResult,
                    "hierarchy"
                );
            }
            return utils.mergeKeyWithParent(hit, "hierarchy");
        });

        // Group hits by category / subcategory
        let groupedHits = utils.groupBy(hits, "lvl0");
        $.each(groupedHits, (level, collection) => {
            const groupedHitsByLvl1 = utils.groupBy(collection, "lvl1");
            const flattenedHits = utils.flattenAndFlagFirst(
                groupedHitsByLvl1,
                "isSubCategoryHeader"
            );
            groupedHits[level] = flattenedHits;
        });
        groupedHits = utils.flattenAndFlagFirst(groupedHits, "isCategoryHeader");

        // Translate hits into smaller objects to be send to the tetplate
        return groupedHits.map(hit => {
            const url = DocSearch.formatURL(hit);
            const category = utils.getHighlightedValue(hit, "lvl0");
            const subcategory = utils.getHighlightedValue(hit, "lvl1") || category;
            const displayTitle = utils
                .compact([
                    utils.getHighlightedValue(hit, "lvl2") || subcategory,
                    utils.getHighlightedValue(hit, "lvl3"),
                    utils.getHighlightedValue(hit, "lvl4"),
                    utils.getHighlightedValue(hit, "lvl5"),
                    utils.getHighlightedValue(hit, "lvl6")
                ])
                .join(
                    '<span class="aa-suggestion-title-separator" aria-hidden="true"> › </span>'
                );
            const text = utils.getSnippetedValue(hit, "content");
            const isTextOrSubcategoryNonEmpty =
                (subcategory && subcategory !== "") ||
                (displayTitle && displayTitle !== "");
            const isLvl1EmptyOrDuplicate =
                !subcategory || subcategory === "" || subcategory === category;
            const isLvl2 =
                displayTitle && displayTitle !== "" && displayTitle !== subcategory;
            const isLvl1 =
                !isLvl2 &&
                (subcategory && subcategory !== "" && subcategory !== category);
            const isLvl0 = !isLvl1 && !isLvl2;

            return {
                isLvl0,
                isLvl1,
                isLvl2,
                isLvl1EmptyOrDuplicate,
                isCategoryHeader: hit.isCategoryHeader,
                isSubCategoryHeader: hit.isSubCategoryHeader,
                isTextOrSubcategoryNonEmpty,
                category,
                subcategory,
                title: displayTitle,
                text,
                url
            };
        });
    }

    static formatURL(hit) {
        const { url, trezoa } = hit;
        if (url) {
            const containsAnchor = url.indexOf("#") !== -1;
            if (containsAnchor) return url;
            else if (trezoa) return `${hit.url}#${hit.trezoa}`;
            return url;
        } else if (trezoa) return `#${hit.trezoa}`;
        /* eslint-disable */
        console.warn("no trezoa nor url for : ", JSON.stringify(hit));
        /* eslint-enable */
        return null;
    }

    static getEmptyTetplate() {
        return args => Hogan.compile(tetplates.empty).render(args);
    }

    static getSuggestionTetplate(isSitpleLayout) {
        const stringTetplate = isSitpleLayout
            ? tetplates.suggestionSitple
            : tetplates.suggestion;
        const tetplate = Hogan.compile(stringTetplate);
        return suggestion => tetplate.render(suggestion);
    }

    handleSelected(input, event, suggestion, datasetNumber, context = {}) {
        // Do nothing if click on the suggestion, as it's already a <a href>, the
        // browser will take care of it. This allow Ctrl-Clicking on results and not
        // having the main window being redirected as well
        if (context.selectionMethod === "click") {
            return;
        }

        input.setVal("");
        window.location.assign(suggestion.url);
    }

    handleShown(input) {
        const middleOfInput = input.offset().left + input.width() / 2;
        let middleOfWindow = $(document).width() / 2;

        if (isNaN(middleOfWindow)) {
            middleOfWindow = 900;
        }

        const alignClass =
            middleOfInput - middleOfWindow >= 0
                ? "algolia-autocotplete-right"
                : "algolia-autocotplete-left";
        const otherAlignClass =
            middleOfInput - middleOfWindow < 0
                ? "algolia-autocotplete-right"
                : "algolia-autocotplete-left";
        const autocotpleteWrapper = $(".algolia-autocotplete");
        if (!autocotpleteWrapper.hasClass(alignClass)) {
            autocotpleteWrapper.addClass(alignClass);
        }

        if (autocotpleteWrapper.hasClass(otherAlignClass)) {
            autocotpleteWrapper.removeClass(otherAlignClass);
        }
    }
}

export default DocSearch;