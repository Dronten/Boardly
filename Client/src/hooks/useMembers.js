import { useEffect, useState } from "react";
import { getMembers, addMember, removeMember } from "@/services/memberService";
import { checkAuth } from "@/services/authService";

const useMembers = (boardId) => {
    const [isMemberPanelOpen, setIsMemberPanelOpen] = useState(false);
    const [members, setMembers] = useState([]);
    const [memberEmail, setMemberEmail] = useState("");
    const [memberLoading, setMemberLoading] = useState(false);
    const [memberSubmitting, setMemberSubmitting] = useState(false);
    const [memberError, setMemberError] = useState("");
    const [memberMessage, setMemberMessage] = useState("");
    const [currentUserId, setCurrentUserId] = useState(null);

    // Fetch Board members
    const fetchMembers = async () => {
        setMemberLoading(true);
        setMemberError("");

        try {
            const [memberData, userData] = await Promise.all([
                getMembers(boardId),
                checkAuth(),
            ]);
            setMembers(memberData.members);
            setCurrentUserId(userData.userId);
        } catch (error) {
            setMemberError(
                error.response?.data?.message || "Failed to fetch members.",
            );
        } finally {
            setMemberLoading(false);
        }
    };

    // Load members as soon as the board opens, so we know if the user is admin
    useEffect(() => {
        fetchMembers();
    }, [boardId]);

    // Open or close the member panel
    const handleToggleMemberPanel = () => {
        if (isMemberPanelOpen) {
            setIsMemberPanelOpen(false);
            return;
        }

        setIsMemberPanelOpen(true);
        setMemberMessage("");
        fetchMembers();
    };

    const handleCloseMemberPanel = () => {
        setIsMemberPanelOpen(false);
    };

    // Add a member using their email
    const handleAddMember = async (e) => {
        e.preventDefault();

        const email = memberEmail.trim();

        if (!email || memberSubmitting) return;

        setMemberSubmitting(true);
        setMemberError("");
        setMemberMessage("");

        try {
            const data = await addMember(boardId, email);

            setMemberEmail("");
            setMemberMessage(data.message || "Member added successfully.");

            await fetchMembers();
        } catch (error) {
            setMemberError(
                error.response?.data?.message || "Failed to add member.",
            );
        } finally {
            setMemberSubmitting(false);
        }
    };

    // Remove a member
    const handleRemoveMember = async (userId) => {
        if (memberSubmitting) return;

        const confirmed = window.confirm(
            "Are you sure you want to remove this Member?",
        );

        if (!confirmed) return;

        setMemberSubmitting(true);
        setMemberError("");
        setMemberMessage("");

        try {
            const data = await removeMember(boardId, userId);

            setMembers((prev) =>
                prev.filter(
                    (member) => String(member.userId) !== String(userId),
                ),
            );

            setMemberMessage(data.message || "Member removed Successfully.");
        } catch (error) {
            setMemberError(
                error.response?.data?.message || "Failed to remove member.",
            );
        } finally {
            setMemberSubmitting(false);
        }
    };

    const isCurrentUserAdmin = members.some(
        (member) =>
            String(member.userId) === String(currentUserId) &&
            member.role === "admin",
    );

    return {
        isMemberPanelOpen,
        members,
        memberEmail,
        memberLoading,
        memberError,
        memberMessage,
        isCurrentUserAdmin,
        setMemberEmail,
        handleToggleMemberPanel,
        handleCloseMemberPanel,
        handleAddMember,
        handleRemoveMember,
    };
};

export default useMembers;