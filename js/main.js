;(function () {
	
	'use strict';

	var isMobile = {
		Android: function() {
			return navigator.userAgent.match(/Android/i);
		},
			BlackBerry: function() {
			return navigator.userAgent.match(/BlackBerry/i);
		},
			iOS: function() {
			return navigator.userAgent.match(/iPhone|iPad|iPod/i);
		},
			Opera: function() {
			return navigator.userAgent.match(/Opera Mini/i);
		},
			Windows: function() {
			return navigator.userAgent.match(/IEMobile/i);
		},
			any: function() {
			return (isMobile.Android() || isMobile.BlackBerry() || isMobile.iOS() || isMobile.Opera() || isMobile.Windows());
		}
	};

	
	var fullHeight = function() {

		if ( !isMobile.any() ) {
			$('.full-height').css('height', $(window).height());
			$(window).resize(function(){
				$('.full-height').css('height', $(window).height());
			});
		}
	};

	var parallax = function() {
		var $elements = $('[data-parallax-ratio]');
		if (!$elements.length) {
			return;
		}
		var pending = false;
		var update = function() {
			var scrollTop = $(window).scrollTop();
			$elements.each(function() {
				var ratio = parseFloat($(this).data('parallax-ratio'));
				$(this).css('background-position', '0px ' + (-scrollTop * (1 - ratio)) + 'px');
			});
			pending = false;
		};
		$(window).on('scroll resize', function() {
			if (!pending) {
				pending = true;
				window.requestAnimationFrame(update);
			}
		});
		update();
	};

	var contentWayPoint = function() {
		var i = 0;
		$('.reveal').waypoint( function( direction ) {

			if( direction === 'down' && !$(this.element).hasClass('animated-fast') ) {
				
				i++;

				$(this.element).addClass('reveal-pending');
				setTimeout(function(){

					$('body .reveal.reveal-pending').each(function(k){
						var el = $(this);
						setTimeout( function () {
							var effect = el.data('animate-effect');
							if ( effect === 'fadeIn') {
								el.addClass('fadeIn animated-fast');
							} else if ( effect === 'fadeInLeft') {
								el.addClass('fadeInLeft animated-fast');
							} else if ( effect === 'fadeInRight') {
								el.addClass('fadeInRight animated-fast');
							} else {
								el.addClass('fadeInUp animated-fast');
							}

							el.removeClass('reveal-pending');
						},  k * 100, 'easeInOutExpo' );
					});
					
				}, 50);
				
			}

		} , { offset: '85%' } );
	};



	var goToTop = function() {

		$('.back-to-top-link').on('click', function(event){
			
			event.preventDefault();

			$('html, body').animate({
				scrollTop: $('html').offset().top
			}, 500, 'easeInOutExpo');
			
			return false;
		});

		$('#logo').on('click', function(event){
			
			event.preventDefault();

			$('html, body').animate({
				scrollTop: $('html').offset().top
			}, 500, 'easeInOutExpo');
			
			return false;
		});

		$(window).scroll(function(){

			var $win = $(window);
			if ($win.scrollTop() > 200) {
				$('.back-to-top').addClass('active');
			} else {
				$('.back-to-top').removeClass('active');
			}

		});
	
	};

	var activeResume = 'work';

	var changeResumeActive = function(section) {
		activeResume = section;
		var workTitle = document.getElementById('workExperienceHeadingButton');
		var formationTitle = document.getElementById('formationHeadingButton');
		var extraTitle = document.getElementById('extraHeadingButton');
		var workContainer = document.getElementById('workContainer');
		var formationContainer = document.getElementById('formationContainer');
		var extraContainer = document.getElementById('extraContainer');
		if(section === 'work') {
			formationTitle.classList.remove('active');
			extraTitle.classList.remove('active');
			workTitle.classList.add('active');
			workContainer.style.display = "block";
			formationContainer.style.display = "none";
			extraContainer.style.display = "none";
		} else if (section === 'formation') {
			workTitle.classList.remove('active');
			extraTitle.classList.remove('active');
			formationTitle.classList.add('active');
			workContainer.style.display = "none";
			formationContainer.style.display = "block";
			extraContainer.style.display = "none";
		} else {
			formationTitle.classList.remove('active');
			workTitle.classList.remove('active');
			extraTitle.classList.add('active');
			workContainer.style.display = "none";
			formationContainer.style.display = "none";
			extraContainer.style.display = "block";
		}
		document.getElementById('workExperienceButton').setAttribute('aria-pressed', section === 'work');
		document.getElementById('formationButton').setAttribute('aria-pressed', section === 'formation');
		document.getElementById('extraButton').setAttribute('aria-pressed', section !== 'work' && section !== 'formation');
		Waypoint.refreshAll();
	};


	// Loading page
	var loaderPage = function() {
		$(".page-loader").fadeOut("slow");
	};

	$('#workExperienceButton').click(function() {
		changeResumeActive('work');
	});

	$('#formationButton').click(function() {
		changeResumeActive('formation');
	});

	$('#extraButton').click(function() {
		changeResumeActive('extra');
	});

	var sectionIds = ['header', 'about', 'resume', 'skills', 'highlights'];

	var savePosition = function() {
		var current = sectionIds[0];
		sectionIds.forEach(function(id) {
			if (document.getElementById(id).getBoundingClientRect().top <= 1) {
				current = id;
			}
		});
		var position = {
			section: current,
			offset: window.pageYOffset - $('#' + current).offset().top,
			resume: activeResume
		};
		try {
			sessionStorage.setItem('position', JSON.stringify(position));
		} catch (e) {}
	};

	var restorePosition = function() {
		var position;
		try {
			position = JSON.parse(sessionStorage.getItem('position'));
			sessionStorage.removeItem('position');
		} catch (e) {}
		if (!position || sectionIds.indexOf(position.section) === -1) {
			return;
		}
		changeResumeActive(position.resume);
		window.scrollTo(0, $('#' + position.section).offset().top + position.offset);
	};

	$('.dropdown-content-language a').click(function() {
		try {
			localStorage.setItem('language', $(this).data('language'));
		} catch (e) {}
		savePosition();
	});


	$(function(){
		contentWayPoint();
		goToTop();
		loaderPage();
		fullHeight();
		parallax();
		changeResumeActive('work');
		restorePosition();
	});


}());