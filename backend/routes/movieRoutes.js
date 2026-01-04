const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

// 获取电影列表
router.get('/list', movieController.getMovies);

// 获取电影详情
router.get('/detail/:id', movieController.getMovieDetail);

// 获取热映电影
router.get('/hot', movieController.getHotMovies);

// 获取即将上映电影
router.get('/coming', movieController.getComingMovies);

// 获取场次详情
router.get('/screening/:id', movieController.getScreeningDetail);

// 获取电影场次
router.get('/:movieId/screenings', movieController.getMovieScreenings);

module.exports = router;