import { useState } from "react";

function usePagination() {
    const [page, setPage] = useState(1);

    const goToPage = (nextPage: number) => {
        setPage(Math.max(1, nextPage));
    };

    const goToNextPage = (hasNextPage: boolean) => {
        if (hasNextPage) {
            setPage((currentPage) => currentPage + 1);
        }
    };

    const goToPreviousPage = (hasPreviousPage: boolean) => {
        if (hasPreviousPage) {
            setPage((currentPage) => Math.max(1, currentPage - 1));
        }
    };

    const resetPage = () => {
        setPage(1);
    };

    return {
        page,
        goToPage,
        goToNextPage,
        goToPreviousPage,
        resetPage,
    };
}

export default usePagination;

