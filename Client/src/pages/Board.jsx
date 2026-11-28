import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { moveCard } from "@/services/cardService";
import DeleteBoardDialog from "@/components/DeleteBoardDialog";
import MembersPanel from "@/components/MemberPanel";
import AddListForm from "@/components/AddListForm";
import BoardHeader from "@/components/BoardHeader";
import List from "@/components/List";
import { flattenGroupedCards, groupCardsByList } from "@/utils/cardGrouping";
import useMembers from "@/hooks/useMembers";
import useBoard from "@/hooks/useBoard";

const Board = () => {
    const { boardId } = useParams();
    const navigate = useNavigate();
    
    const {
        board,
        lists,
        cards,
        loading,
        error,
        actionError,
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
        setCards,
        setActionError,
    } = useBoard(boardId);

    const {
        isMemberPanelOpen,
        members,
        memberEmail,
        memberLoading,
        memberSubmitting,
        memberError,
        memberMessage,
        isCurrentUserAdmin,
        setMemberEmail,
        handleToggleMemberPanel,
        handleCloseMemberPanel,
        handleAddMember,
        handleRemoveMember,
    } = useMembers(boardId);

    const cardsRef = useRef(cards);
    const dragStartCardsRef = useRef(null);

    useEffect(() => {
        cardsRef.current = cards;
    }, [cards]);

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

    if (loading) {
        return <p className="p-8">Loading Board...</p>;
    }

    if (error) {
        return (
            <div className="p-8">
                <p role="alert" className="text-red-600">
                    {error}
                </p>
                <button
                    onClick={() => navigate("/home")}
                    className="mt-4 underline cursor-pointer"
                >
                    Back to Home
                </button>
            </div>
        );
    }

    if (!board) {
        return <p className="p-8">Board not found.</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <button
                onClick={() => navigate("/home")}
                className="mb-6 text-sm text-gray-600 cursor-pointer hover:underline"
            >
                Back to Home
            </button>
            <BoardHeader
                title={board.title}
                isEditing={isEditingBoardTitle}
                editedTitle={editedBoardTitle}
                onTitleChange={setEditedBoardTitle}
                onSubmit={handleUpdateBoardTitle}
                onEditClick={handleStartEditBoardTitle}
                onCancelEdit={handleCancelEditBoardTitle}
                onDeleteClick={handleOpenDeleteDialog}
            />

            {/* Members button */}
            <div className="mt-4">
                <button
                    type="button"
                    onClick={handleToggleMemberPanel}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 hover:bg-gray-100"
                >
                    {isMemberPanelOpen ? "Close Members" : "Members"}
                </button>
            </div>

            {/*Members side panel */}
            {isMemberPanelOpen && (
                <MembersPanel
                    members={members}
                    isAdmin={isCurrentUserAdmin}
                    memberEmail={memberEmail}
                    loading={memberLoading}
                    submitting={memberSubmitting}
                    message={memberMessage}
                    error={memberError}
                    onClose={handleCloseMemberPanel}
                    onEmailChange={setMemberEmail}
                    onAddMember={handleAddMember}
                    onRemoveMember={handleRemoveMember}
                />
            )}

            <AddListForm
                newListTitle={newListTitle}
                onCreateList={handleCreateList}
                onTitleChange={setNewListTitle}
                submitting={listSubmitting}
            />

            {actionError && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                    {actionError}
                </p>
            )}

            <DragDropProvider
                onDragStart={() => {
                    //Save the original positions before the dragging begins.
                    dragStartCardsRef.current = cardsRef.current.map(
                        (card) => ({
                            ...card,
                        }),
                    );
                }}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                <div className="mt-8 flex gap-4 overflow-x-auto pb-4">
                    {lists.map((list) => (
                        <List
                            key={list._id}
                            list={list}
                            cards={cards
                                .filter((card) => card.listId === list._id)
                                .sort((a, b) => a.order - b.order)}
                            isEditing={editingListId === list._id}
                            editedTitle={editingListTitle}
                            submitting={listSubmitting}
                            onTitleChange={setEditingListTitle}
                            onSaveEdit={() => handleUpdateList(list._id)}
                            onCancelEdit={handleCancelEditList}
                            onEditClick={() => handleStartEditList(list)}
                            onDelete={() => handleDeleteList(list._id)}
                            editingCardId={editingCardId}
                            editedCardTitle={editingCardTitle}
                            editedCardDescription={editingCardDescription}
                            cardSubmitting={cardSubmitting}
                            onCardTitleChange={setEditingCardTitle}
                            onCardDescriptionChange={setEditingCardDescription}
                            onSaveCard={(cardId) =>
                                handleUpdateCard(list._id, cardId)
                            }
                            onCancelEditCard={handleCancelEditCard}
                            onEditCard={handleStartEditCard}
                            onDeleteCard={(cardId) =>
                                handleDeleteCard(list._id, cardId)
                            }
                            isAddingCard={newCardListId === list._id}
                            newCardTitle={newCardTitle}
                            newCardDescription={newCardDescription}
                            onNewCardTitleChange={setNewCardTitle}
                            onNewCardDescriptionChange={setNewCardDescription}
                            onCreateCard={(e) => handleCreateCard(e, list._id)}
                            onCancelAddCard={handleCancelCard}
                            onOpenAddCard={() => handleAddCard(list)}
                        />
                    ))}
                </div>
            </DragDropProvider>
            {isDeleteDialogOpen && (
                <DeleteBoardDialog
                    boardTitle={board.title}
                    error={deleteError}
                    submitting={deleteSubmitting}
                    onCancel={handleCloseDeleteDialog}
                    onConfirm={handleDeleteBoard}
                />
            )}
        </div>
    );
};

export default Board;
