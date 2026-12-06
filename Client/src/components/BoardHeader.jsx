import { Button } from "@/components/ui/button";

const BoardHeader = ({
    isAdmin,
    title,
    isEditing,
    editedTitle,
    onTitleChange,
    onSubmit,
    onEditClick,
    onCancelEdit,
    onDeleteClick,
}) => {
    return isEditing ? (
        <form onSubmit={onSubmit} className="mb-6 flex gap-2">
            <input
                value={editedTitle}
                onChange={(e) => onTitleChange(e.target.value)}
                className="rounded-lg border p-2"
                placeholder="Board title"
                required
                autoFocus
            />

            <button
                type="submit"
                className="rounded-lg border px-3 py-2 hover:bg-gray-100 cursor-pointer "
            >
                Save
            </button>

            <button
                type="button"
                className="rounded-lg border px-3 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={onCancelEdit}
            >
                Cancel
            </button>
        </form>
    ) : (
        <div className="mb-6 flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-gray-900">{title}</h1>

            {isAdmin && (
                <>
                    <button
                        type="button"
                        className="rounded-lg border px-3 py-2 hover:bg-gray-100 cursor-pointer"
                        onClick={onEditClick}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={onDeleteClick}
                        className="ml-auto rounded-lg bg-red-500 px-4 py-2 font-medium text-white transition hover:bg-red-800 cursor-pointer"
                    >
                        Delete Board
                    </button>
                </>
            )}
        </div>
    );
};

export default BoardHeader;
