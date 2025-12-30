// 현재 로그인한 사용자 정보
let currentUser = null;

// 페이지 로드 시 초기화
window.addEventListener('DOMContentLoaded', function() {
    currentUser = JSON.parse(localStorage.getItem('currentUser'));

    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // 환영 메시지 표시
    document.getElementById('welcomeMsg').textContent = `${currentUser.nickname}님, 환영합니다!`;

    // 게시글 폼 이벤트
    document.getElementById('postForm').addEventListener('submit', handlePostSubmit);

    // 로그아웃 버튼
    document.getElementById('logoutBtn').addEventListener('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    });

    // 게시글 로드
    loadPosts();
});

// 게시글 작성 처리
function handlePostSubmit(e) {
    e.preventDefault();

    const bookTitle = document.getElementById('bookTitle').value;
    const postContent = document.getElementById('postContent').value;
    const postImageFile = document.getElementById('postImage').files[0];

    // 이미지 처리
    if (postImageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            savePost(bookTitle, postContent, e.target.result);
        };
        reader.readAsDataURL(postImageFile);
    } else {
        savePost(bookTitle, postContent, null);
    }
}

// 게시글 저장
function savePost(bookTitle, content, imageData) {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];

    const newPost = {
        id: Date.now(),
        userId: currentUser.id,
        nickname: currentUser.nickname,
        bookTitle: bookTitle,
        content: content,
        image: imageData,
        likes: [],
        comments: [],
        createdAt: new Date().toISOString()
    };

    posts.unshift(newPost);
    localStorage.setItem('posts', JSON.stringify(posts));

    // 폼 초기화
    document.getElementById('postForm').reset();

    // 게시글 다시 로드
    loadPosts();

    alert('게시글이 작성되었습니다!');
}

// 게시글 로드
function loadPosts() {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const postsContainer = document.getElementById('postsContainer');

    if (posts.length === 0) {
        postsContainer.innerHTML = '<p style="text-align: center; color: #7f8c8d;">아직 작성된 게시글이 없습니다.</p>';
        return;
    }

    postsContainer.innerHTML = posts.map(post => createPostHTML(post)).join('');

    // 이벤트 리스너 추가
    posts.forEach(post => {
        const likeBtn = document.getElementById(`like-${post.id}`);
        if (likeBtn) {
            likeBtn.addEventListener('click', () => toggleLike(post.id));
        }

        // 수정/삭제 버튼 (자신의 글만)
        if (post.userId === currentUser.id) {
            const editBtn = document.getElementById(`edit-${post.id}`);
            const deleteBtn = document.getElementById(`delete-${post.id}`);

            if (editBtn) {
                editBtn.addEventListener('click', () => editPost(post.id));
            }
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => deletePost(post.id));
            }
        }

        // 댓글 작성 버튼
        const commentBtn = document.getElementById(`comment-btn-${post.id}`);
        if (commentBtn) {
            commentBtn.addEventListener('click', () => addComment(post.id));
        }

        // 댓글 삭제 버튼
        const comments = post.comments || [];
        comments.forEach(comment => {
            if (comment.userId === currentUser.id) {
                const deleteCommentBtn = document.getElementById(`delete-comment-${comment.id}`);
                if (deleteCommentBtn) {
                    deleteCommentBtn.addEventListener('click', () => deleteComment(post.id, comment.id));
                }
            }
        });
    });
}

// 게시글 HTML 생성
function createPostHTML(post) {
    const postDate = new Date(post.createdAt).toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const isLiked = post.likes.includes(currentUser.id);
    const likeCount = post.likes.length;
    const likeIcon = isLiked ? '❤️' : '🤍';

    // 자신의 글인지 확인
    const isMyPost = post.userId === currentUser.id;

    // 댓글 HTML 생성
    const comments = post.comments || [];
    const commentsHTML = comments.map(comment => {
        const commentDate = new Date(comment.createdAt).toLocaleString('ko-KR', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        const isMyComment = comment.userId === currentUser.id;

        return `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-author">${comment.nickname}</span>
                    <span class="comment-date">${commentDate}</span>
                    ${isMyComment ? `<button class="comment-delete-btn" id="delete-comment-${comment.id}">삭제</button>` : ''}
                </div>
                <div class="comment-content">${comment.content}</div>
            </div>
        `;
    }).join('');

    return `
        <div class="post-card">
            <div class="post-header">
                <div>
                    <span class="post-author">${post.nickname}</span>
                    <span class="post-date">${postDate}</span>
                </div>
                ${isMyPost ? `
                    <div class="post-menu">
                        <button class="btn-icon" id="edit-${post.id}">✏️ 수정</button>
                        <button class="btn-icon" id="delete-${post.id}">🗑️ 삭제</button>
                    </div>
                ` : ''}
            </div>
            <div class="post-book-title">📖 ${post.bookTitle}</div>
            <div class="post-content">${post.content}</div>
            ${post.image ? `<img src="${post.image}" alt="Book image" class="post-image">` : ''}
            <div class="post-actions">
                <button class="like-btn ${isLiked ? 'liked' : ''}" id="like-${post.id}">
                    ${likeIcon} <span>${likeCount}</span>
                </button>
            </div>
            <div class="comments-section">
                <div class="comments-header">댓글 ${comments.length}개</div>
                <div class="comments-list">
                    ${commentsHTML}
                </div>
                <div class="comment-form">
                    <input type="text" id="comment-input-${post.id}" placeholder="댓글을 입력하세요..." class="comment-input">
                    <button class="btn-secondary" id="comment-btn-${post.id}">작성</button>
                </div>
            </div>
        </div>
    `;
}

// 좋아요 토글
function toggleLike(postId) {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    const likeIndex = post.likes.indexOf(currentUser.id);

    if (likeIndex > -1) {
        // 좋아요 취소
        post.likes.splice(likeIndex, 1);
    } else {
        // 좋아요 추가
        post.likes.push(currentUser.id);
    }

    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
}

// 게시글 수정
function editPost(postId) {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const post = posts.find(p => p.id === postId);

    if (!post || post.userId !== currentUser.id) {
        alert('수정 권한이 없습니다.');
        return;
    }

    const newBookTitle = prompt('책 제목을 입력하세요:', post.bookTitle);
    if (newBookTitle === null) return;

    const newContent = prompt('내용을 입력하세요:', post.content);
    if (newContent === null) return;

    if (newBookTitle.trim() === '' || newContent.trim() === '') {
        alert('책 제목과 내용을 입력해주세요.');
        return;
    }

    post.bookTitle = newBookTitle.trim();
    post.content = newContent.trim();

    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
    alert('게시글이 수정되었습니다!');
}

// 게시글 삭제
function deletePost(postId) {
    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const postIndex = posts.findIndex(p => p.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    if (post.userId !== currentUser.id) {
        alert('삭제 권한이 없습니다.');
        return;
    }

    if (!confirm('정말 삭제하시겠습니까?')) {
        return;
    }

    posts.splice(postIndex, 1);
    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
    alert('게시글이 삭제되었습니다.');
}

// 댓글 추가
function addComment(postId) {
    const commentInput = document.getElementById(`comment-input-${postId}`);
    const commentContent = commentInput.value.trim();

    if (commentContent === '') {
        alert('댓글 내용을 입력해주세요.');
        return;
    }

    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    if (!post.comments) {
        post.comments = [];
    }

    const newComment = {
        id: Date.now(),
        userId: currentUser.id,
        nickname: currentUser.nickname,
        content: commentContent,
        createdAt: new Date().toISOString()
    };

    post.comments.push(newComment);
    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
}

// 댓글 삭제
function deleteComment(postId, commentId) {
    if (!confirm('댓글을 삭제하시겠습니까?')) {
        return;
    }

    const posts = JSON.parse(localStorage.getItem('posts')) || [];
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    const commentIndex = post.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) return;

    const comment = post.comments[commentIndex];
    if (comment.userId !== currentUser.id) {
        alert('삭제 권한이 없습니다.');
        return;
    }

    post.comments.splice(commentIndex, 1);
    localStorage.setItem('posts', JSON.stringify(posts));
    loadPosts();
}
