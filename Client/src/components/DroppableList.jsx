import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";

const DroppableList = ({ listId, children }) => {
    const { ref, isDropTarget } = useDroppable({
        id: listId,
        type: "list",
        accept: "card",
        collisionPriority: CollisionPriority.Low,
    });

    return (
        <div
            ref={ref}
            className={`min-h-12 rounded-md transition-colors ${isDropTarget ? "bg-blue-50" : ""}`}
        >
            {children}
        </div>
    );
};

export default DroppableList;