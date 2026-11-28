import { useSortable } from "@dnd-kit/react/sortable";

// function to drag and sort card within or between lists
const SortableCard = ({ card, index, listId, children }) => {
    const { ref, isDragging } = useSortable({
        id: card._id,
        index,
        group: listId,
        type: "card",
        accept: "card",
    });

    return (
        <div
            ref={ref}
            className={`transition-opacity ${isDragging ? "opacity-40" : "opacity-100"}`}
        >
            {children}
        </div>
    );
};

export default SortableCard;