const app = getApp();

Page({
  data: {
    movie: {},
    screenings: {},
    selectedDate: '',
    dates: [],
    loading: true,
    error: '',
    movieId: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    // 确保movieId是字符串格式，与数据库ID类型兼容
    const movieId = options.id || '1';
    this.setData({
      movieId: movieId
    });
    
    // 在开发环境中，为了模拟后端API工作，我们先加载模拟数据
    // 在生产环境中，这个方法会从后端API获取数据
    this.loadMovieDetail();
  },

  // 加载电影详情
  loadMovieDetail: async function() {
    try {
      this.setData({ loading: true, error: '' });
      
      // 1. 从后端API获取电影详情数据
      const movieResult = await app.request(`/movie/detail/${this.data.movieId}`, 'GET', {}, false);
      
      if (!movieResult || !movieResult.success || !movieResult.data) {
        throw new Error('电影数据获取失败');
      }
      
      let movie = movieResult.data;
      console.log('成功获取电影数据:', movie);
      
      // 格式化电影数据，确保字段名与前端一致
      if (movie.release_date) {
        movie.releaseDate = movie.release_date;
      }
      if (movie.type) {
        movie.genre = movie.type;
      }
      
      // 添加必要的兼容字段
      if (!movie.poster) {
        movie.poster = '';
      }
      if (!movie.cover) {
        movie.cover = '';
      }
      if (!movie.description) {
        movie.description = '';
      }
      
      // 2. 获取电影场次数据
      const screeningsResult = await app.request(`/movie/${this.data.movieId}/screenings`, 'GET', {}, false);
      let screenings = {};
      
      if (screeningsResult && screeningsResult.success && screeningsResult.data) {
        // 格式化场次数据按日期分组
        screenings = this.formatScreeningsByDate(screeningsResult.data);
        console.log('成功获取场次数据:', screenings);
      }
      
      // 提取可用日期并按顺序排列
      const dates = Object.keys(screenings).sort();
      const selectedDate = dates.length > 0 ? dates[0] : '';
      
      this.setData({
        movie,
        screenings,
        dates,
        selectedDate,
        loading: false
      });
    } catch (error) {
      console.error('加载电影详情失败:', error);
      this.setData({
        error: '加载失败，请稍后重试',
        loading: false
      });
    }
  },
  
  // 格式化场次数据按日期分组
  formatScreeningsByDate: function(screenings) {
    const formatted = {};
    
    screenings.forEach(screening => {
      // 假设start_time是ISO格式的字符串
      const date = new Date(screening.start_time).toISOString().split('T')[0];
      
      if (!formatted[date]) {
        formatted[date] = [];
      }
      
      formatted[date].push({
        id: screening.id,
        startTime: screening.start_time,
        endTime: screening.end_time,
        price: screening.price,
        hallName: screening.hall_name || `影厅${screening.hall_id}`,
        remainingSeats: screening.remaining_seats
      });
    });
    
    return formatted;
  },

  // 选择日期
  onDateSelect: function(e) {
    const date = e.currentTarget.dataset.date;
    this.setData({ selectedDate: date });
  },

  // 选择场次
  onScreeningSelect: function(e) {
    const screening = e.currentTarget.dataset.screening;
    wx.navigateTo({
      url: `/pages/seatSelect/seatSelect?screeningId=${screening.id}&movieTitle=${this.data.movie.title}`
    });
  },

  // 不再使用模拟数据，完全从后端API获取电影详情和场次数据
});