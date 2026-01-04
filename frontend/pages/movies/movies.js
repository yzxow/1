const app = getApp();

Page({
  data: {
    movies: [],
    loading: true,
    error: '',
    currentStatus: 'now_playing', // 默认为正在热映
    tabs: [
      { key: 'now_playing', text: '正在热映' },
      { key: 'coming', text: '即将上映' }
    ]
  },

  onLoad: function() {
    this.loadMovies();
  },

  // 切换标签页
  onTabChange: function(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ 
      currentStatus: status,
      movies: [],
      loading: true
    });
    this.loadMovies();
  },

  // 加载电影列表 - 从后端API获取数据
  loadMovies: async function() {
    try {
      this.setData({ error: '', loading: true });
      console.log('从后端API获取电影列表数据');
      
      // 根据当前状态调用对应的API端点
      let apiEndpoint;
      if (this.data.currentStatus === 'now_playing') {
        apiEndpoint = '/movie/hot'; // 获取热映电影
      } else {
        apiEndpoint = '/movie/coming'; // 获取即将上映电影
      }
      
      // 调用后端API
      const result = await app.request(apiEndpoint, 'GET', {}, false);
      
      if (result && result.success && result.data && Array.isArray(result.data)) {
        console.log('成功获取电影数据，数量:', result.data.length);
        
        // 处理电影数据，确保字段名与前端一致
        const movies = result.data.map(movie => {
          const formattedMovie = { ...movie };
          
          // 格式化字段名
          if (movie.release_date) {
            formattedMovie.releaseDate = movie.release_date;
          }
          if (movie.type) {
            formattedMovie.genre = movie.type;
          }
          
          return formattedMovie;
        });
        
        this.setData({
          movies: movies,
          loading: false
        });
      } else {
        console.error('获取电影数据失败或返回格式不正确:', result);
        this.setData({
          movies: [],
          loading: false,
          error: '电影数据加载失败'
        });
      }
    } catch (error) {
      console.error('加载电影列表失败:', error);
      this.setData({
        movies: [],
        loading: false,
        error: '网络请求失败，请稍后重试'
      });
    }
  },

  // 跳转到电影详情
  goToMovieDetail: function(e) {
    const movieId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/movieDetail/movieDetail?id=${movieId}`
    });
  },

  // 下拉刷新
  onPullDownRefresh: function() {
    this.loadMovies().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 不再使用模拟数据，完全从后端API获取数据
});