/** Paging and layout shared by every table. */
export const tableProps = {
    dataKey: '_id',
    paginator: true,
    rows: 10,
    rowsPerPageOptions: [5, 10, 25, 50],
    paginatorTemplate: 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown'
};
