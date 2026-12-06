import { Button } from "@/components/ui/button";

const AddCardForm = ({
    isOpen,
    title,
    description,
    onDescriptionChange,
    onCreate,
    onTitleChange,
    submitting,
    onCancel,
    onAddCard,
}) => {
    return isOpen ? (
        <form onSubmit={(e) => onCreate(e)} className="mt-3 w-full space-y-2">
            <input
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                placeholder="Card Title"
                className="w-full rounded-lg border p-2"
                required
            />

            <textarea
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-lg border p-2"
            />

            <Button
            variant="secondary"
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-purple-700 hover:bg-purple-900 px-3 py-2 text-white disabled:opacity-50 cursor-pointer"
            >
                {submitting ? "Adding..." : "Add Card"}
            </Button>

            <Button
            variant="outline"
                type="button"
                className="mt-1 w-full rounded-lg border px-3 py-2 text-center cursor-pointer"
                onClick={() => onCancel()}
            >
                Cancel
            </Button>
        </form>
    ) : (
        <Button
            variant="outline"
            size="lg"
            type="button"
            className="mt-3 w-full rounded-lg border px-3 py-2 text-center cursor-pointer text-indigo-600"
            onClick={() => onAddCard()}
        >
            Add Card
        </Button>
    );
};
export default AddCardForm;
