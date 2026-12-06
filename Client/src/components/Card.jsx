import { Button } from "@/components/ui/button";

const Card = ({
    card,
    isEditing,
    editedTitle,
    editedDescription,
    submitting,
    onTitleChange,
    onDescriptionChange,
    onSave,
    onCancelEdit,
    onEditClick,
    onDelete,
}) => {
    return (
        <div className="rounded-md border p-4">
            {isEditing ? (
                <div className="space-y-2">
                    <input
                        value={editedTitle}
                        onChange={(e) => onTitleChange(e.target.value)}
                        placeholder="Card title"
                        className="w-full rounded border p-2"
                    />
                    <textarea
                        value={editedDescription}
                        onChange={(e) => onDescriptionChange(e.target.value)}
                        placeholder="Description"
                        className="w-full rounded border p-2"
                    />
                    <div className=" flex items-center justify-end gap-2">
                        <Button
                            variant="outline"
                            type="button"
                            disabled={submitting}
                            onClick={onSave}
                            className="cursor-pointer"
                        >
                            Save
                        </Button>{" "}
                        <Button
                            variant="destructive"
                            type="button"
                            onClick={onCancelEdit}
                            className="cursor-pointer"
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            ) : (
                <>
                    <h3 className="font-extrabold">{card.title}</h3>
                    {card.description && (
                        <p className="mt-2 mb-6 text-sm text-gray-600">
                            {card.description}
                        </p>
                    )}

                    <div className="mt-5 flex gap-3 justify-end">
                        <Button
                            variant="outline"
                            type="button"
                            onClick={onEditClick}
                            className="cursor-pointer"
                        >
                            Edit
                        </Button>

                        <Button
                        variant="destructive"
                            type="button"
                            disabled={submitting}
                            onClick={onDelete}
                            className="cursor-pointer"
                        >
                            Delete
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};
export default Card;
