import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080";
const WS_URL = "ws://localhost:8080";

function App() {
  const [activePage, setActivePage] = useState("home");

  const [annonces, setAnnonces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [currentUser, setCurrentUser] = useState(null);
  const [authForm, setAuthForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    categoryId: "",
  });
  const [selectedImage, setSelectedImage] = useState(null);

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAnnonceForEdit, setSelectedAnnonceForEdit] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    categoryId: "",
  });

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedAnnonceForMessage, setSelectedAnnonceForMessage] = useState(null);
  const [messageContent, setMessageContent] = useState("");

  const [myMessages, setMyMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [selectedConversationKey, setSelectedConversationKey] = useState(null);
  const [replyContent, setReplyContent] = useState("");

  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedAnnonceForReport, setSelectedAnnonceForReport] = useState(null);
  const [reportForm, setReportForm] = useState({
    reason: "Annonce suspecte",
    description: "",
  });

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminStats, setAdminStats] = useState(null);
  const [adminReports, setAdminReports] = useState([]);

  useEffect(() => {
    fetchCategories();
    fetchAnnonces();

    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const getCurrentUserId = () => {
    return Number(currentUser?.userId || currentUser?.id);
  };

  const getToken = () => {
    return localStorage.getItem("token");
  };

  const goToHomeSection = (sectionId) => {
    setActivePage("home");

    if (sectionId) {
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 80);
    } else {
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }, 80);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/api/categories`);
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error("Erreur catégories:", error);
    }
  };

  const fetchAnnonces = async () => {
    try {
      const response = await fetch(`${API_URL}/api/annonces`);
      const data = await response.json();
      setAnnonces(data);
    } catch (error) {
      console.error("Erreur annonces:", error);
    }
  };

  const isOwnAnnonce = (annonce) => {
    return currentUser && annonce.user && Number(annonce.user.id) === getCurrentUserId();
  };

  const handleAuthChange = (e) => {
    setAuthForm({
      ...authForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();

    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";

    const body =
      authMode === "login"
        ? {
            email: authForm.email,
            password: authForm.password,
          }
        : {
            nom: authForm.nom,
            prenom: authForm.prenom,
            email: authForm.email,
            password: authForm.password,
          };

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error("Connexion impossible");
      }

      const data = await response.json();

      localStorage.setItem("token", data.token);
      localStorage.setItem("currentUser", JSON.stringify(data));

      setCurrentUser(data);
      setShowAuthModal(false);

      setAuthForm({
        nom: "",
        prenom: "",
        email: "",
        password: "",
      });
    } catch (error) {
      alert("Erreur : vérifie les informations saisies.");
      console.error(error);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");

    setCurrentUser(null);
    setActivePage("home");
    setShowAdminModal(false);
    setMyMessages([]);
    setSelectedConversationKey(null);
  };

  const handleCreateChange = (e) => {
    setCreateForm({
      ...createForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateAnnonce = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      alert("Tu dois être connecté(e) pour publier une annonce.");
      return;
    }

    try {
      const annonceResponse = await fetch(`${API_URL}/api/annonces`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          title: createForm.title,
          description: createForm.description,
          price: Number(createForm.price),
          location: createForm.location,
          userId: getCurrentUserId(),
          categoryId: Number(createForm.categoryId),
        }),
      });

      if (!annonceResponse.ok) {
        const errorText = await annonceResponse.text();
        throw new Error(`Erreur annonce: ${annonceResponse.status} - ${errorText}`);
      }

      const createdAnnonce = await annonceResponse.json();

      if (selectedImage) {
        const formData = new FormData();
        formData.append("file", selectedImage);

        const imageResponse = await fetch(`${API_URL}/api/images/annonce/${createdAnnonce.id}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          body: formData,
        });

        if (!imageResponse.ok) {
          const errorText = await imageResponse.text();
          throw new Error(`Erreur image: ${imageResponse.status} - ${errorText}`);
        }
      }

      setCreateForm({
        title: "",
        description: "",
        price: "",
        location: "",
        categoryId: "",
      });

      setSelectedImage(null);
      setShowCreateModal(false);

      await fetchAnnonces();

      alert("Annonce publiée avec succès !");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const openEditModal = (annonce) => {
    if (!currentUser) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }

    if (!isOwnAnnonce(annonce)) {
      alert("Tu ne peux modifier que tes propres annonces.");
      return;
    }

    setSelectedAnnonceForEdit(annonce);
    setEditImage(null);

    setEditForm({
      title: annonce.title || "",
      description: annonce.description || "",
      price: annonce.price || "",
      location: annonce.location || "",
      categoryId: annonce.category?.id || "",
    });

    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateAnnonce = async (e) => {
    e.preventDefault();

    if (!selectedAnnonceForEdit) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/annonces/${selectedAnnonceForEdit.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          title: editForm.title,
          description: editForm.description,
          price: Number(editForm.price),
          location: editForm.location,
          userId: getCurrentUserId(),
          categoryId: Number(editForm.categoryId),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur modification: ${response.status} - ${errorText}`);
      }

      if (editImage) {
        const formData = new FormData();
        formData.append("file", editImage);

        const imageResponse = await fetch(`${API_URL}/api/images/annonce/${selectedAnnonceForEdit.id}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
          body: formData,
        });

        if (!imageResponse.ok) {
          const errorText = await imageResponse.text();
          throw new Error(`Annonce modifiée, mais erreur image: ${imageResponse.status} - ${errorText}`);
        }
      }

      setShowEditModal(false);
      setSelectedAnnonceForEdit(null);
      setEditImage(null);

      await fetchAnnonces();

      alert("Annonce modifiée avec succès !");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const handleDeleteAnnonce = async (annonceId) => {
    const confirmDelete = window.confirm("Voulez-vous vraiment supprimer cette annonce ?");

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/annonces/${annonceId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      setAnnonces((prev) => prev.filter((annonce) => annonce.id !== annonceId));
      alert("Annonce supprimée avec succès !");
    } catch (error) {
      alert("Erreur suppression annonce : " + error.message);
      console.error(error);
    }
  };

  const openMessageModal = (annonce) => {
    if (!currentUser) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }

    if (isOwnAnnonce(annonce)) {
      alert("Tu ne peux pas contacter ton propre compte.");
      return;
    }

    setSelectedAnnonceForMessage(annonce);
    setMessageContent("");
    setShowMessageModal(true);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();

    if (!selectedAnnonceForMessage) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          senderId: getCurrentUserId(),
          receiverId: selectedAnnonceForMessage.user.id,
          annonceId: selectedAnnonceForMessage.id,
          content: messageContent,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur message: ${response.status} - ${errorText}`);
      }

      setShowMessageModal(false);
      setSelectedAnnonceForMessage(null);
      setMessageContent("");

      alert("Message envoyé avec succès !");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const getOtherPersonFromMessage = (message) => {
    const sentByMe = Number(message.sender?.id) === getCurrentUserId();
    return sentByMe ? message.receiver : message.sender;
  };

  const buildConversationsFromMessages = (messages) => {
    const grouped = {};

    messages.forEach((message) => {
      const otherPerson = getOtherPersonFromMessage(message);
      const annonceId = message.annonce?.id || "annonce";
      const otherId = otherPerson?.id || "user";
      const key = `${annonceId}-${otherId}`;

      if (!grouped[key]) {
        grouped[key] = {
          key,
          annonce: message.annonce,
          otherPerson,
          messages: [],
        };
      }

      grouped[key].messages.push(message);
    });

    return Object.values(grouped).map((conversation) => ({
      ...conversation,
      messages: conversation.messages.sort((a, b) => {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }),
    }));
  };

  const loadMessages = async () => {
    if (!currentUser) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }

    setMessagesLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/messages/user/${getCurrentUserId()}`, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Impossible de charger les messages: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const cleanData = Array.isArray(data) ? data : [];
      const conversations = buildConversationsFromMessages(cleanData);

      setMyMessages(cleanData);

      if (conversations.length > 0 && !selectedConversationKey) {
        setSelectedConversationKey(conversations[0].key);
      }
    } catch (error) {
      alert(error.message);
      console.error(error);
    } finally {
      setMessagesLoading(false);
    }
  };

  const openMessagesPage = async () => {
    if (!currentUser) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }

    setActivePage("messages");
    await loadMessages();
  };

  const handleSendConversationReply = async (e, conversation) => {
    e.preventDefault();

    if (!replyContent.trim()) {
      alert("Écris une réponse avant d’envoyer.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          senderId: getCurrentUserId(),
          receiverId: conversation.otherPerson.id,
          annonceId: conversation.annonce.id,
          content: replyContent,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur réponse: ${response.status} - ${errorText}`);
      }

      setReplyContent("");
      await loadMessages();
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const openReportModal = (annonce) => {
    if (!currentUser) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }

    if (isOwnAnnonce(annonce)) {
      alert("Tu ne peux pas signaler ta propre annonce.");
      return;
    }

    setSelectedAnnonceForReport(annonce);
    setReportForm({
      reason: "Annonce suspecte",
      description: "",
    });
    setShowReportModal(true);
  };

  const handleReportChange = (e) => {
    setReportForm({
      ...reportForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleSendReport = async (e) => {
    e.preventDefault();

    if (!selectedAnnonceForReport) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          annonceId: selectedAnnonceForReport.id,
          userId: getCurrentUserId(),
          reason: reportForm.reason,
          description: reportForm.description,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur signalement: ${response.status} - ${errorText}`);
      }

      setShowReportModal(false);
      setSelectedAnnonceForReport(null);
      setReportForm({
        reason: "Annonce suspecte",
        description: "",
      });

      alert("Signalement envoyé avec succès !");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const openAdminDashboard = async () => {
    const token = getToken();

    try {
      const statsResponse = await fetch(`${API_URL}/api/admin/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!statsResponse.ok) {
        const errorText = await statsResponse.text();
        throw new Error(`Erreur stats: ${statsResponse.status} - ${errorText}`);
      }

      const statsData = await statsResponse.json();

      const reportsResponse = await fetch(`${API_URL}/api/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!reportsResponse.ok) {
        const errorText = await reportsResponse.text();
        throw new Error(`Erreur reports: ${reportsResponse.status} - ${errorText}`);
      }

      const reportsData = await reportsResponse.json();

      setAdminStats(statsData);
      setAdminReports(reportsData);
      setShowAdminModal(true);
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const updateReportStatus = async (reportId, status) => {
    try {
      const response = await fetch(`${API_URL}/api/reports/${reportId}/status?status=${status}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur modification: ${response.status} - ${errorText}`);
      }

      await openAdminDashboard();
      alert("Statut du signalement mis à jour !");
    } catch (error) {
      alert(error.message);
      console.error(error);
    }
  };

  const filteredAnnonces = annonces.filter((annonce) => {
    const matchesSearch =
      annonce.title?.toLowerCase().includes(search.toLowerCase()) ||
      annonce.description?.toLowerCase().includes(search.toLowerCase()) ||
      annonce.location?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || annonce.category?.id === Number(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  const getImageUrl = (annonce) => {
    if (!annonce.images || annonce.images.length === 0) {
      return null;
    }

    const lastImage = annonce.images[annonce.images.length - 1];
    return encodeURI(`${API_URL}${lastImage.filePath}`);
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleString("fr-FR");
  };

  const conversations = buildConversationsFromMessages(myMessages);
  const selectedConversation =
    conversations.find((conv) => conv.key === selectedConversationKey) || conversations[0];

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    const socket = new WebSocket(`${WS_URL}/ws/messages`);

    socket.onopen = () => {
      console.log("WebSocket messages connecté");
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "NEW_MESSAGE") {
          const myId = getCurrentUserId();

          const concernsMe =
            Number(data.senderId) === myId || Number(data.receiverId) === myId;

          if (concernsMe && activePage === "messages") {
            loadMessages();
          }
        }
      } catch (error) {
        console.error("Erreur lecture WebSocket:", error);
      }
    };

    socket.onerror = (error) => {
      console.error("Erreur WebSocket:", error);
    };

    socket.onclose = () => {
      console.log("WebSocket messages fermé");
    };

    return () => {
      socket.close();
    };
  }, [currentUser, activePage]);

  return (
    <div className="app">
      <header className={activePage === "home" ? "hero" : "hero compact-hero"}>
        <div className="hero-decoration hero-dot-one"></div>
        <div className="hero-decoration hero-dot-two"></div>
        <div className="hero-decoration hero-dot-three"></div>

        <nav className="navbar">
          <div className="logo" onClick={() => goToHomeSection()}>
            EduAnnonces
          </div>

          <div className="nav-links">
            <button className="nav-link-button cream-nav" onClick={() => goToHomeSection("annonces")}>
              Annonces
            </button>

            <button className="nav-link-button cream-nav" onClick={() => goToHomeSection("categories")}>
              Catégories
            </button>

            {currentUser?.role === "ADMIN" && (
              <button className="admin-button" onClick={openAdminDashboard}>
                Admin
              </button>
            )}

            {currentUser && currentUser?.role !== "ADMIN" && (
              <>
                <button className="messages-button" onClick={openMessagesPage}>
                  Mes messages
                </button>

                <button className="publish-button" onClick={() => setShowCreateModal(true)}>
                  Publier
                </button>
              </>
            )}

            {currentUser ? (
              <div className="user-menu">
                <span>{currentUser.prenom}</span>
                <button className="login-button" onClick={logout}>
                  Déconnexion
                </button>
              </div>
            ) : (
              <button
                className="login-button"
                onClick={() => {
                  setAuthMode("login");
                  setShowAuthModal(true);
                }}
              >
                Connexion
              </button>
            )}
          </div>
        </nav>

        {activePage === "home" && (
          <div className="hero-main">
            <div className="hero-content">
              <p className="eyebrow">Plateforme étudiante</p>
              <h1>Achète, vends et échange entre étudiants.</h1>
              <p>
                Logement, livres, services, covoiturage : une plateforme simple
                pour publier et consulter des annonces étudiantes.
              </p>
            </div>

            <div className="hero-illustration" aria-hidden="true">
              <div className="illustration-card">
                <div className="illustration-header">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div className="illustration-screen">
                  <div className="mini-card mini-card-one">
                    <strong>Livres</strong>
                    <span>150 DH</span>
                  </div>

                  <div className="mini-card mini-card-two">
                    <strong>Service</strong>
                    <span>59 DH</span>
                  </div>

                  <div className="chat-chip chip-one">Salut !</div>
                  <div className="chat-chip chip-two">Dispo ?</div>
                </div>

                <div className="illustration-footer">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {activePage === "home" && (
        <main className="home-main">
          <section className="filters" id="categories">
            <input
              type="text"
              placeholder="Rechercher une annonce..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="all">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </section>

          <section className="stats">
            <div>
              <strong>{annonces.length}</strong>
              <span>Annonces</span>
            </div>

            <div>
              <strong>{categories.length}</strong>
              <span>Catégories</span>
            </div>

            <div>
              <strong>100%</strong>
              <span>Étudiants</span>
            </div>
          </section>

          <section className="annonces-section" id="annonces">
            <div className="section-title">
              <p>Annonces disponibles</p>
              <h2>Dernières publications</h2>
            </div>

            <div className="annonces-grid">
              {filteredAnnonces.length === 0 ? (
                <p className="empty-message">Aucune annonce trouvée.</p>
              ) : (
                filteredAnnonces.map((annonce) => {
                  const imageUrl = getImageUrl(annonce);
                  const own = isOwnAnnonce(annonce);

                  return (
                    <article className="annonce-card" key={annonce.id}>
                      <div className="image-box">
                        {imageUrl ? (
                          <img src={imageUrl} alt={annonce.title} />
                        ) : (
                          <div className="image-placeholder">Aucune image</div>
                        )}
                      </div>

                      <div className="card-content">
                        <div className="card-top">
                          <span className="category">
                            {annonce.category?.name || "Sans catégorie"}
                          </span>
                          <span className="price">{annonce.price} DH</span>
                        </div>

                        <h3>{annonce.title}</h3>
                        <p>{annonce.description}</p>

                        <div className="card-footer">
                          <span>{annonce.location}</span>
                          <span>{own ? "Votre annonce" : `Par ${annonce.user?.prenom}`}</span>
                        </div>

                        {currentUser?.role !== "ADMIN" && (
                          <div className="card-actions">
                            {own ? (
                              <>
                                <button className="contact-button" onClick={() => openEditModal(annonce)}>
                                  Modifier
                                </button>

                                <button className="report-button" onClick={() => handleDeleteAnnonce(annonce.id)}>
                                  Supprimer
                                </button>
                              </>
                            ) : (
                              <>
                                <button className="contact-button" onClick={() => openMessageModal(annonce)}>
                                  Contacter
                                </button>

                                <button className="report-button" onClick={() => openReportModal(annonce)}>
                                  Signaler
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </main>
      )}

      {activePage === "messages" && (
        <main className="messages-page">
          <div className="page-title">
            <div>
              <p className="eyebrow-dark">Messagerie temps réel</p>
              <h1>Mes conversations</h1>
              <p>
                Les nouveaux messages apparaissent automatiquement grâce à Spring WebSocket.
              </p>
            </div>

            <button className="refresh-button" onClick={loadMessages}>
              Actualiser
            </button>
          </div>

          {messagesLoading ? (
            <div className="empty-page">Chargement des messages...</div>
          ) : conversations.length === 0 ? (
            <div className="empty-page">Aucune conversation trouvée.</div>
          ) : (
            <div className="messages-layout">
              <aside className="conversation-sidebar">
                <h2>Conversations</h2>

                {conversations.map((conversation) => {
                  const lastMessage = conversation.messages[conversation.messages.length - 1];

                  return (
                    <button
                      key={conversation.key}
                      className={
                        selectedConversation?.key === conversation.key
                          ? "conversation-tab active"
                          : "conversation-tab"
                      }
                      onClick={() => {
                        setSelectedConversationKey(conversation.key);
                        setReplyContent("");
                      }}
                    >
                      <strong>
                        {conversation.otherPerson?.prenom} {conversation.otherPerson?.nom}
                      </strong>

                      <span>{conversation.annonce?.title}</span>

                      <small>
                        {lastMessage?.content?.length > 45
                          ? lastMessage.content.slice(0, 45) + "..."
                          : lastMessage?.content}
                      </small>
                    </button>
                  );
                })}
              </aside>

              <section className="chat-panel">
                <div className="chat-panel-header">
                  <div>
                    <h2>{selectedConversation?.annonce?.title}</h2>
                    <p>
                      Conversation avec{" "}
                      <strong>
                        {selectedConversation?.otherPerson?.prenom}{" "}
                        {selectedConversation?.otherPerson?.nom}
                      </strong>
                    </p>
                  </div>

                  <span>{selectedConversation?.messages.length} message(s)</span>
                </div>

                <div className="chat-window-page">
                  {selectedConversation?.messages.map((message) => {
                    const sentByMe = Number(message.sender?.id) === getCurrentUserId();

                    return (
                      <div key={message.id} className={sentByMe ? "chat-line mine" : "chat-line"}>
                        <div className="chat-bubble-page">
                          <div className="chat-meta">
                            <strong>
                              {sentByMe ? "Moi" : `${message.sender?.prenom} ${message.sender?.nom}`}
                            </strong>

                            <small>{formatDate(message.createdAt)}</small>
                          </div>

                          <p>{message.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form className="reply-box" onSubmit={(e) => handleSendConversationReply(e, selectedConversation)}>
                  <textarea
                    placeholder={`Répondre à ${selectedConversation?.otherPerson?.prenom}...`}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                  />

                  <button type="submit">Envoyer</button>
                </form>
              </section>
            </div>
          )}
        </main>
      )}

      {showAuthModal && (
        <div className="modal-overlay">
          <div className="auth-modal">
            <button className="close-button" onClick={() => setShowAuthModal(false)}>
              ×
            </button>

            <h2>{authMode === "login" ? "Connexion" : "Créer un compte"}</h2>

            <p>
              {authMode === "login"
                ? "Connecte-toi pour contacter les annonceurs et publier."
                : "Crée ton compte étudiant pour utiliser la plateforme."}
            </p>

            <form onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <>
                  <input
                    type="text"
                    name="nom"
                    placeholder="Nom"
                    value={authForm.nom}
                    onChange={handleAuthChange}
                    required
                  />

                  <input
                    type="text"
                    name="prenom"
                    placeholder="Prénom"
                    value={authForm.prenom}
                    onChange={handleAuthChange}
                    required
                  />
                </>
              )}

              <input
                type="email"
                name="email"
                placeholder="Email"
                value={authForm.email}
                onChange={handleAuthChange}
                required
              />

              <input
                type="password"
                name="password"
                placeholder="Mot de passe"
                value={authForm.password}
                onChange={handleAuthChange}
                required
              />

              <button type="submit" className="auth-submit">
                {authMode === "login" ? "Se connecter" : "S’inscrire"}
              </button>
            </form>

            <button className="switch-auth" onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
              {authMode === "login" ? "Pas encore de compte ? S’inscrire" : "Déjà un compte ? Se connecter"}
            </button>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="auth-modal create-modal">
            <button className="close-button" onClick={() => setShowCreateModal(false)}>
              ×
            </button>

            <h2>Publier une annonce</h2>
            <p>Ajoute les informations de ton annonce étudiante.</p>

            <form onSubmit={handleCreateAnnonce}>
              <input
                type="text"
                name="title"
                placeholder="Titre de l’annonce"
                value={createForm.title}
                onChange={handleCreateChange}
                required
              />

              <textarea
                name="description"
                placeholder="Description"
                value={createForm.description}
                onChange={handleCreateChange}
                required
              />

              <input
                type="number"
                name="price"
                placeholder="Prix en DH"
                value={createForm.price}
                onChange={handleCreateChange}
                required
              />

              <input
                type="text"
                name="location"
                placeholder="Ville"
                value={createForm.location}
                onChange={handleCreateChange}
                required
              />

              <select name="categoryId" value={createForm.categoryId} onChange={handleCreateChange} required>
                <option value="">Choisir une catégorie</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <input type="file" accept="image/*" onChange={(e) => setSelectedImage(e.target.files[0])} />

              <button type="submit" className="auth-submit">
                Publier l’annonce
              </button>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedAnnonceForEdit && (
        <div className="modal-overlay">
          <div className="auth-modal create-modal">
            <button className="close-button" onClick={() => setShowEditModal(false)}>
              ×
            </button>

            <h2>Modifier l’annonce</h2>
            <p>Modifie les informations de ton annonce et ajoute une nouvelle image si besoin.</p>

            <form onSubmit={handleUpdateAnnonce}>
              <input
                type="text"
                name="title"
                placeholder="Titre de l’annonce"
                value={editForm.title}
                onChange={handleEditChange}
                required
              />

              <textarea
                name="description"
                placeholder="Description"
                value={editForm.description}
                onChange={handleEditChange}
                required
              />

              <input
                type="number"
                name="price"
                placeholder="Prix en DH"
                value={editForm.price}
                onChange={handleEditChange}
                required
              />

              <input
                type="text"
                name="location"
                placeholder="Ville"
                value={editForm.location}
                onChange={handleEditChange}
                required
              />

              <select name="categoryId" value={editForm.categoryId} onChange={handleEditChange} required>
                <option value="">Choisir une catégorie</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <input type="file" accept="image/*" onChange={(e) => setEditImage(e.target.files[0])} />

              <button type="submit" className="auth-submit">
                Enregistrer les modifications
              </button>
            </form>
          </div>
        </div>
      )}

      {showMessageModal && selectedAnnonceForMessage && (
        <div className="modal-overlay">
          <div className="auth-modal">
            <button className="close-button" onClick={() => setShowMessageModal(false)}>
              ×
            </button>

            <h2>Contacter l’annonceur</h2>

            <p>
              Message à {selectedAnnonceForMessage.user?.prenom} pour l’annonce :
              <strong> {selectedAnnonceForMessage.title}</strong>
            </p>

            <form onSubmit={handleSendMessage}>
              <textarea
                placeholder="Écris ton message..."
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                required
              />

              <button type="submit" className="auth-submit">
                Envoyer le message
              </button>
            </form>
          </div>
        </div>
      )}

      {showReportModal && selectedAnnonceForReport && (
        <div className="modal-overlay">
          <div className="auth-modal">
            <button className="close-button" onClick={() => setShowReportModal(false)}>
              ×
            </button>

            <h2>Signaler une annonce</h2>

            <p>
              Signalement pour :
              <strong> {selectedAnnonceForReport.title}</strong>
            </p>

            <form onSubmit={handleSendReport}>
              <select name="reason" value={reportForm.reason} onChange={handleReportChange} required>
                <option value="Annonce suspecte">Annonce suspecte</option>
                <option value="Contenu abusif">Contenu abusif</option>
                <option value="Arnaque possible">Arnaque possible</option>
                <option value="Mauvaise catégorie">Mauvaise catégorie</option>
                <option value="Autre">Autre</option>
              </select>

              <textarea
                name="description"
                placeholder="Explique brièvement le problème..."
                value={reportForm.description}
                onChange={handleReportChange}
                required
              />

              <button type="submit" className="auth-submit">
                Envoyer le signalement
              </button>
            </form>
          </div>
        </div>
      )}

      {showAdminModal && (
        <div className="modal-overlay">
          <div className="admin-modal">
            <button className="close-button" onClick={() => setShowAdminModal(false)}>
              ×
            </button>

            <div className="admin-header">
              <div>
                <p className="eyebrow-dark">Administration</p>
                <h2>Tableau de bord</h2>
              </div>

              <button className="refresh-button" onClick={openAdminDashboard}>
                Actualiser
              </button>
            </div>

            {adminStats && (
              <div className="admin-stats">
                <div>
                  <strong>{adminStats.totalUsers}</strong>
                  <span>Utilisateurs</span>
                </div>

                <div>
                  <strong>{adminStats.totalAnnonces}</strong>
                  <span>Annonces</span>
                </div>

                <div>
                  <strong>{adminStats.totalReports}</strong>
                  <span>Signalements</span>
                </div>

                <div>
                  <strong>{adminStats.totalMessages}</strong>
                  <span>Messages</span>
                </div>

                <div>
                  <strong>{adminStats.pendingReports}</strong>
                  <span>En attente</span>
                </div>
              </div>
            )}

            <div className="admin-section-title">
              <h3>Signalements reçus</h3>
              <p>Gestion des annonces signalées par les utilisateurs.</p>
            </div>

            <div className="reports-list">
              {adminReports.length === 0 ? (
                <p className="empty-message">Aucun signalement trouvé.</p>
              ) : (
                adminReports.map((report) => (
                  <div className="report-card" key={report.id}>
                    <div className="report-main">
                      <div>
                        <span className={report.status === "PENDING" ? "status pending" : "status reviewed"}>
                          {report.status}
                        </span>

                        <h4>{report.annonce?.title || "Annonce supprimée"}</h4>

                        <p>
                          <strong>Raison :</strong> {report.reason}
                        </p>

                        <p>
                          <strong>Description :</strong> {report.description}
                        </p>

                        <p>
                          <strong>Signalé par :</strong> {report.reportedBy?.prenom} {report.reportedBy?.nom}
                        </p>
                      </div>

                      <div className="report-actions">
                        <button onClick={() => updateReportStatus(report.id, "REVIEWED")}>
                          Marquer traité
                        </button>

                        <button className="danger-light" onClick={() => updateReportStatus(report.id, "PENDING")}>
                          Remettre en attente
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;