const { pool } = require('../config/database');

// 获取电影列表
const getMovies = async (req, res) => {
  try {
    const { page = 1, limit = 10, type = '' } = req.query;
    let query = 'SELECT * FROM movies WHERE 1=1';
    const params = [];
    
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    // 获取总数
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as count FROM (${query}) as temp`,
      params
    );
    const total = countResult[0].count;
    
    // 获取分页数据
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));
    
    const [movies] = await pool.query(query, params);
    
    res.json({
      success: true,
      data: movies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取电影列表失败',
      error: error.message
    });
  }
};

// 获取电影详情
const getMovieDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [movies] = await pool.query(
      'SELECT * FROM movies WHERE id = ?',
      [id]
    );
    
    if (movies.length === 0) {
      return res.status(404).json({
        success: false,
        message: '电影不存在'
      });
    }
    
    res.json({
      success: true,
      data: movies[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取电影详情失败',
      error: error.message
    });
  }
};

// 获取热映电影
const getHotMovies = async (req, res) => {
  try {
    const [movies] = await pool.query(
      'SELECT * FROM movies WHERE status = ? ORDER BY rating DESC LIMIT 10',
      ['now_playing']
    );
    
    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取热映电影失败',
      error: error.message
    });
  }
};

// 获取即将上映电影
const getComingMovies = async (req, res) => {
  try {
    const [movies] = await pool.query(
      'SELECT * FROM movies WHERE status = ? ORDER BY release_date ASC LIMIT 10',
      ['coming']
    );
    
    res.json({
      success: true,
      data: movies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取即将上映电影失败',
      error: error.message
    });
  }
};

// 获取电影场次
const getMovieScreenings = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { date = '' } = req.query;
    
    let query = `
      SELECT 
        s.*, 
        h.name as hall_name
      FROM screenings s
      JOIN halls h ON s.hall_id = h.id
      WHERE s.movie_id = ?
    `;
    const params = [movieId];
    
    if (date) {
      query += ' AND DATE(s.start_time) = ?';
      params.push(date);
    }
    
    query += ' ORDER BY s.start_time ASC';
    
    const [screenings] = await pool.query(query, params);
    
    res.json({
      success: true,
      data: screenings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取电影场次失败',
      error: error.message
    });
  }
};

// 获取场次详情
const getScreeningDetail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [screenings] = await pool.query(
      `
        SELECT 
          s.*, 
          m.title as movie_title, 
          m.poster, 
          h.name as hall_name, 
          h.seat_map 
        FROM screenings s
        JOIN movies m ON s.movie_id = m.id
        JOIN halls h ON s.hall_id = h.id
        WHERE s.id = ?
      `,
      [id]
    );
    
    if (screenings.length === 0) {
      return res.status(404).json({
        success: false,
        message: '场次不存在'
      });
    }
    
    // 获取已售出的座位
    const [soldSeats] = await pool.query(
      `
        SELECT 
          GROUP_CONCAT(seat_number) as sold_seats 
        FROM orders 
        WHERE screening_id = ? AND status IN ('paid', 'completed')
      `,
      [id]
    );
    
    const result = screenings[0];
    result.sold_seats = soldSeats[0].sold_seats ? soldSeats[0].sold_seats.split(',') : [];
    
    // 解析seat_map为JSON对象
    try {
      if (result.seat_map) {
        result.seats_layout = JSON.parse(result.seat_map);
      } else {
        result.seats_layout = { rows: 10, cols: 10 }; // 默认布局
      }
    } catch (e) {
      result.seats_layout = { rows: 10, cols: 10 }; // 解析失败时使用默认布局
    }
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取场次详情失败',
      error: error.message
    });
  }
};

module.exports = {
  getMovies,
  getMovieDetail,
  getHotMovies,
  getComingMovies,
  getMovieScreenings,
  getScreeningDetail
};