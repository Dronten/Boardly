import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    deleteBoard,
    getBoard,
    updateBoardTitle,
} from "@/services/boardService";
import { createList, deleteList, editListTitle } from "@/services/listService";
import {
    createCard,
    updateCard,
    deleteCard,
} from "@/services/cardService";

const useBoard = (boardId) => {
    const navigate = useNavigate();

    // Board data
    const [board, setBoard] = useState(null);
    const [lists, setLists] = useState([]);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    //Board title editing
    const [isEditingBoardTitle, setIsEditingBoardTitle] = useState(false);
    const [editedBoardTitle, setEditedBoardTitle] = useState("");

    // Delete Board state
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deleteSubmitting, setDeleteSubmitting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // List form state
    const [newListTitle, setNewListTitle] = useState("");
    const [editingListId, setEditingListId] = useState(null);
    const [editingListTitle, setEditingListTitle] = useState("");
    const [listSubmitting, setListSubmitting] = useState(false);

    // Card form state
    const [newCardListId, setNewCardListId] = useState(null);
    const [newCardTitle, setNewCardTitle] = useState("");
    const [newCardDescription, setNewCardDescription] = useState("");

    const [editingCardId, setEditingCardId] = useState(null);
    const [editingCardTitle, setEditingCardTitle] = useState("");
    const [editingCardDescription, setEditingCardDescription] = useState("");
    const [cardSubmitting, setCardSubmitting] = useState(false);

    // Load the board, its lists, and its cards
    useEffect(() => {
        const fetchBoard = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await getBoard(boardId);

                if (data.success) {
                    setBoard(data.board);
                    setLists(data.lists);
                    setCards(data.cards);
                } else {
                    setError(
                        data.message ||
                        "Failed to load Board. Please try again",
                    );
                }
            } catch (error) {
                setError(
                    error.response?.data?.message || "Unable to load board.",
                );
            } finally {
                setLoading(false);
            }
        };
        fetchBoard();
    }, [boardId]);

    const handleStartEditBoardTitle = () => {
        setEditedBoardTitle(board.title);
        setIsEditingBoardTitle(true);
    };

    const handleCancelEditBoardTitle = () => {
        setIsEditingBoardTitle(false);
    };

    // Update Board title
    const handleUpdateBoardTitle = async (e) => {
        e.preventDefault();
        setActionError("");

        const title = editedBoardTitle.trim();

        if (!title) return;

        try {
            const data = await updateBoardTitle(boardId, title);

            setBoard(data.board);
            setIsEditingBoardTitle(false);
        } catch (error) {
            setActionError(
                error.response?.data?.message ||
                "Unable to update board title.",
            );
        }
    };


    // Open delete dialog
    const handleOpenDeleteDialog = () => {
        setDeleteError("");
        setIsDeleteDialogOpen(true);
    };

    // Close delete dialog
    const handleCloseDeleteDialog = () => {
        setIsDeleteDialogOpen(false);
        setDeleteError("");
    };

    // Delete the Board
    const handleDeleteBoard = async () => {
        if (deleteSubmitting) return;

        setDeleteSubmitting(true);
        setDeleteError("");

        try {
            await deleteBoard(boardId);

            navigate("/home");
        } catch (error) {
            setDeleteError(
                error.response?.data?.message || "Failed to delete board.",
            );
        } finally {
            setDeleteSubmitting(false);
        }
    };

    // ------------------------LISTS---------------------------

    // Create a list
    const handleCreateList = async (e) => {
        e.preventDefault();

        const title = newListTitle.trim();

        if (!title || listSubmitting) return;

        setListSubmitting(true);
        setActionError("");

        try {
            const data = await createList(boardId, title);

            setLists((prev) =>
                [...prev, data.list].sort((a, b) => a.order - b.order),
            );

            setNewListTitle("");
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to create list.",
            );
        } finally {
            setListSubmitting(false);
        }
    };

    const handleStartEditList = (list) => {
        setEditingListId(list._id);
        setEditingListTitle(list.title);
        setActionError("");
    };

    const handleCancelEditList = () => {
        setEditingListId(null);
        setEditingListTitle("");
    };

    // Edit list title
    const handleUpdateList = async (listId) => {
        const title = editingListTitle.trim();

        if (!title || listSubmitting) return;

        setListSubmitting(true);
        setActionError("");

        try {
            const data = await editListTitle(boardId, listId, title);

            setLists((prev) =>
                prev.map((list) => (list._id === listId ? data.list : list)),
            );

            setEditingListId(null);
            setEditingListTitle("");
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to update list.",
            );
        } finally {
            setListSubmitting(false);
        }
    };

    // Delete list and its cards
    const handleDeleteList = async (listId) => {
        if (listSubmitting) return;

        const confirmed = window.confirm(
            "Delete this list and all cards inside it?",
        );

        if (!confirmed) return;

        setListSubmitting(true);
        setActionError("");

        try {
            await deleteList(boardId, listId);

            setLists((prev) => prev.filter((list) => list._id !== listId));

            setCards((prev) => prev.filter((card) => card.listId !== listId));
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to delete list.",
            );
        } finally {
            setListSubmitting(false);
        }
    };

    // ------------------------CARDS---------------------------

    const handleAddCard = (list) => {
        setNewCardListId(list._id);
        setNewCardTitle("");
        setNewCardDescription("");
    };

    const handleCancelCard = () => {
        setNewCardListId(null);
        setNewCardTitle("");
        setNewCardDescription("");
    };

    // Create a card
    const handleCreateCard = async (e, listId) => {
        e.preventDefault();

        const title = newCardTitle.trim();
        const description = newCardDescription.trim();

        if (!title || cardSubmitting) return;

        setCardSubmitting(true);
        setActionError("");

        try {
            const data = await createCard(listId, title, description);

            setCards((prev) => [...prev, data.card]);

            setNewCardTitle("");
            setNewCardDescription("");
            setNewCardListId(null);
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to create card.",
            );
        } finally {
            setCardSubmitting(false);
        }
    };

    const handleStartEditCard = (card) => {
        setEditingCardId(card._id);
        setEditingCardTitle(card.title);
        setEditingCardDescription(card.description || "");
    };

    const handleCancelEditCard = () => {
        setEditingCardId(null);
        setEditingCardTitle("");
        setEditingCardDescription("");
    };

    // Update a card
    const handleUpdateCard = async (listId, cardId) => {
        const title = editingCardTitle.trim();
        const description = editingCardDescription.trim();

        if (!title || cardSubmitting) return;

        setCardSubmitting(true);
        setActionError("");

        try {
            const data = await updateCard(listId, cardId, title, description);

            setCards((prev) =>
                prev.map((card) => (card._id === cardId ? data.card : card)),
            );

            setEditingCardId(null);
            setEditingCardTitle("");
            setEditingCardDescription("");
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to update card.",
            );
        } finally {
            setCardSubmitting(false);
        }
    };

    // Delete a card
    const handleDeleteCard = async (listId, cardId) => {
        if (cardSubmitting) return;

        const confirmed = window.confirm("Delete this card?");
        if (!confirmed) return;

        setCardSubmitting(true);
        setActionError("");

        try {
            await deleteCard(listId, cardId);

            setCards((prev) => prev.filter((card) => card._id !== cardId));
        } catch (error) {
            setActionError(
                error.response?.data?.message || "Failed to delete card.",
            );
        } finally {
            setCardSubmitting(false);
        }
    };

    return {
        // data
        board,
        lists,
        cards,
        loading,
        error,
        actionError,

        // board title + delete dialog
        isEditingBoardTitle,
        editedBoardTitle,
        setEditedBoardTitle,
        isDeleteDialogOpen,
        deleteSubmitting,
        deleteError,
        handleStartEditBoardTitle,
        handleCancelEditBoardTitle,
        handleUpdateBoardTitle,
        handleOpenDeleteDialog,
        handleCloseDeleteDialog,
        handleDeleteBoard,

        // lists
        newListTitle,
        setNewListTitle,
        editingListId,
        editingListTitle,
        setEditingListTitle,
        listSubmitting,
        handleCreateList,
        handleStartEditList,
        handleCancelEditList,
        handleUpdateList,
        handleDeleteList,

        // cards
        newCardListId,
        newCardTitle,
        setNewCardTitle,
        newCardDescription,
        setNewCardDescription,
        editingCardId,
        editingCardTitle,
        setEditingCardTitle,
        editingCardDescription,
        setEditingCardDescription,
        cardSubmitting,
        handleAddCard,
        handleCancelCard,
        handleCreateCard,
        handleStartEditCard,
        handleCancelEditCard,
        handleUpdateCard,
        handleDeleteCard,

        // the drag handlers still in Board.jsx need these
        setCards,
        setActionError,
    };
};

export default useBoard;