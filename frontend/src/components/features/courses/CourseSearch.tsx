interface CourseSearchProps {
    search: string;
    onSearchChange: (value: string) => void;
}

function CourseSearch({
    search,
    onSearchChange,
}: CourseSearchProps) {
    return (
        <div>
            <label
                htmlFor="course-search"
                className="mb-2 block text-sm font-medium text-slate-700"
            >
                Search courses
            </label>

            <input
                id="course-search"
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search by keyword..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
        </div>
    );
}

export default CourseSearch;