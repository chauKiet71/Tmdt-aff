/**
 * New and saved articles share one page. A new article gets its number in the address on its first save, and the
 * editor stays as it is, with the cursor and whatever was typed meanwhile.
 */
export const editHref = (id?: number) => (id === undefined ? "/admin/news/edit" : `/admin/news/edit?bai=${id}`);
