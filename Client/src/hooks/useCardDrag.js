import { useEffect, useRef } from "react";
import { move } from "@dnd-kit/helpers";
import { isSortable } from "@dnd-kit/react/sortable";
import { moveCard } from "@/services/cardService";
import { groupCardsByList, flattenGroupedCards } from "@/utils/cardGrouping";

const useCardDrag = ({ cards, setCards, lists, setActionError }) => {
    const cardsRef = useRef(cards);
    const dragStartCardsRef = useRef(null);

    useEffect(() => {
        cardsRef.current = cards;
    }, [cards]);

    const handleDragStart = () => {
        dragStartCardsRef.current = cardsRef.current.map((card) => ({
            ...card,
        }));
    };

    const handleDragOver = (event) => {
        const { source } = event.operation;

        if (!isSortable(source)) return;

        // Get the latest card data.
        const currentCards = cardsRef.current;

        // Convert our flat cards into grouped lists.
        const groupedCards = groupCardsByList(currentCards, lists);

        // Let DnD Kit move the card between groups.
        const movedCards = move(groupedCards, event);

        // Convert the result back into our normal flat array.
        const nextCards = flattenGroupedCards(movedCards);

        // Update both the ref and React state.
        cardsRef.current = nextCards;
        setCards(nextCards);
    };

    const handleDragEnd = async (event) => {
        const { source, target } = event.operation;

        // State before the drag started (saved in onDragStart)
        const startCards = dragStartCardsRef.current;
        dragStartCardsRef.current = null;

        const rollback = () => {
            if (startCards) {
                cardsRef.current = startCards;
                setCards(startCards);
            }
        };

        if (event.canceled || !target || !isSortable(source) || !startCards) {
            rollback();
            return;
        }

        const cardId = String(source.id);
        const originalCard = startCards.find((c) => String(c._id) === cardId);
        const movedCard = cardsRef.current.find(
            (c) => String(c._id) === cardId,
        );

        if (!originalCard || !movedCard) {
            rollback();
            return;
        }

        const sourceListId = String(originalCard.listId);
        const destinationListId = String(movedCard.listId);
        const newOrder = movedCard.order;

        // Nothing changed
        if (
            sourceListId === destinationListId &&
            originalCard.order === newOrder
        ) {
            return;
        }

        try {
            setActionError("");

            const data = await moveCard(
                sourceListId,
                cardId,
                destinationListId,
                newOrder,
            );

            const updatedCards = cardsRef.current.map((card) =>
                String(card._id) === cardId
                    ? {
                        ...card,
                        ...data.card,
                        listId: destinationListId,
                        order: newOrder,
                    }
                    : card,
            );

            cardsRef.current = updatedCards;
            setCards(updatedCards);
        } catch (error) {
            console.error("Card movement failed:", error);
            setActionError(
                error.response?.data?.message || "Failed to move card.",
            );
            rollback();
        }
    };

    return { handleDragStart, handleDragOver, handleDragEnd };

};

export default useCardDrag;