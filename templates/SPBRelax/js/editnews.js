
var ANKETA_AJAX_URL   = '/index.php?controller=ajax';
var ANKETA_UPLOAD_URL = ANKETA_AJAX_URL + '&mod=upload_new';

var MAX_GALLERY_IMAGES = 30;  // максимум фото в основной галерее
var MAX_VERIFY_IMAGES  = 10;   // максимум фото верификации

var uploadedGalleryCount = 0; // уже загружено в галерею
var uploadedVerifyCount  = 0; // уже загружено верификации
var galleryQueueCount    = 0; // в очереди на загрузку (галерея)
var verifyQueueCount     = 0; // в очереди на загрузку (верификация)


$(function () {

  const AJAX_URL   = ANKETA_AJAX_URL;
  const UPLOAD_URL = ANKETA_UPLOAD_URL;

  function scrollToEl($el) {
    $('html,body').stop().animate({ scrollTop: $el.offset().top - 70 }, 1100);
  }

  function fail($el, msg) {
    scrollToEl($el);
    DLEPush.error(msg);
    return false;
  }

  const imagesListEl = document.getElementById('images_list');
  if (imagesListEl) {
    new Sortable(imagesListEl, {
      swapThreshold: 0.11,
      animation: 150,
      handle: '.icon_move',
      onEnd: function () {
        const images_sort_save = [];
        $('#images_list li').each(function () {
          images_sort_save.push($(this).data('id'));
        });

        $('#xf_images').val(images_sort_save.join(',_,'));

        $.post(UPLOAD_URL, {
          subaction: 'sorting_photo',
          images: images_sort_save.join('|||'),
          news_id: NEWS_ID,
          author: ''
        });
      }
    });
  }

  // ============================================================
  // КАРТА (Яндекс)
  // ============================================================
  let placemark;
  let map = false;

  function updateBxItemValue(val) {
    $('#value_map_yandex').val(val);

    if (IS_EDIT) {
      $.post(AJAX_URL, { mod: 'upload_new', geosave: 1, news_id: NEWS_ID, coords: val }, function (data) {
        if (data !== 'ok') {
          DLEPush.error('Произошла ошибка, расположение не удалось сохранить, возможно вы не авторизованы на сайте.');
        }
      });
    }
  }

  function showAddress(str) {
    $('#addr_404').hide();

    if (str.toLowerCase().indexOf('питер') === -1) {
      str = 'Питер ' + str;
    }

    ymaps.geocode(str, { results: 1 }).then(
      function (res) {
        const firstGeoObject = res.geoObjects.get(0);
        if (!firstGeoObject) $('#addr_404').show();
        HideLoading();

        const c = firstGeoObject.geometry.getCoordinates();
        map.panTo(c);
        placemark.geometry.setCoordinates(c);
        updateBxItemValue(c.join(','));
      },
      function () {
        $('#addr_404').show();
        HideLoading();
      }
    );
  }

  $('#address').keyup(function (event) {
    if (event.keyCode === 13) {
      ShowLoading();
      showAddress($('#address').val());
      return false;
    }
  });

  ymaps.ready(function () {
    map = new ymaps.Map('yaMap', {
      center: coords.split(','),
      zoom: 16,
      controls: ['zoomControl'],
      behaviors: ['drag', 'multiTouch', 'scrollZoom']
    });

    placemark = new ymaps.Placemark(
      coords.split(','),
      {},
      {
        draggable: true,
        iconLayout: ymaps.templateLayoutFactory.createClass(
          '<svg class="map-icon"><use xlink:href="/templates/' +dle_skin+'/img/sprite.svg#location"></use></svg>'
        ),
        iconShape: {
          type: 'Rectangle',
          coordinates: [[-20, -40], [20, 0]]
        }
      }
    );

    placemark.events.add('dragend', function () {
      updateBxItemValue(placemark.geometry.getCoordinates().join(','));
      map.panTo(placemark.geometry.getCoordinates());
    });

    map.geoObjects.add(placemark);
  });

  // ============================================================
  // [EDIT-ONLY] ПРЕДЗАПОЛНЕНИЕ ПОЛЕЙ
  // ============================================================
  if (IS_EDIT) {

    // Теги
    if (typeof tags_new !== 'undefined') {
      for (let i in tags_new) {
        $('[name="tags_new[]"][value=' + tags_new[i] + ']').prop('checked', true);
      }
    }

    // XFields
    if (typeof xfdata !== 'undefined') {
      for (let i in xfdata) {
        let input = null;

        if ($('#xf_' + i).length) {
          input = $('#xf_' + i);
        } else if ($("[name='xfield[" + i + "]']").length) {
          input = $("[name='xfield[" + i + "]']");
        }

        // Особый случай: время
        if (i === 'time') {
          const time = xfdata[i].replace(/&#58;/g, ':').split('-');
          $('[name=time]').val(time[0]).trigger('change');
          $('[name=time1]').val(time[1]).trigger('change');
          continue;
        }

        if (!input) continue;

        const tagName = input.prop('tagName');

        if (tagName === 'INPUT' || tagName === 'TEXTAREA') {
          if (input.prop('type') === 'checkbox') {
            if (xfdata[i] != 0) input.prop('checked', true);
          } else if (input.prop('type') === 'radio') {
            if (xfdata[i] != 0) input.val([1]).prop('checked', true);
          } else {
            input.val(xfdata[i]);
          }
        } else if (tagName === 'SELECT') {
          input.find('option').each(function () {
            if (this.value == xfdata[i]) {
              $(this).prop('selected', true).trigger('change.select2');
            }
          });
        }
      }
    }

    // Синхронизация метро/район после загрузки
    setTimeout(function () {

      if( !$('#xf_metro').val() && !$('#xf_rayon').val() ) return true;

      if (!$('#xf_metro').val() ) {
        $('.metroblock select').prop('disabled', true).trigger('refresh');
        $('.raionblock select').prop('disabled', false).trigger('refresh');
        $('.metroblock_clear').hide();
        $('.raion_clear').show();
      } else {
        $('.metroblock select').prop('disabled', false).trigger('refresh');
        $('.raionblock select').prop('disabled', true).trigger('refresh');
        $('.metroblock_clear').show();
        $('.raion_clear').hide();
      }
    }, 100);

    // Блок «Выезд»
    if ($('#xf_viezd1').val() || $('#xf_viezd2').val() || $('#xf_viezd3').val()) {
      $('.block_viezd').show();
    } else {
      $('.block_viezd input').prop('checked', false);
      $('.block_viezd').hide();
    }

    // Предзаполнение фото/видео/голоса
    if (typeof xfdata2 !== 'undefined' && xfdata2) {
      const images = xfdata2;

      // Верификация
      if (images.verify) {
        const verify = images.verify.split(',_,');
        for (let i in verify) {
          uploadedVerifyCount++;
          $('.verifi_photos').append(
            '<li class="uploaded-photos__item active"'+( images_moderate.includes( verify[i].split('/').pop() ) ? ' style="background: #0080007a"' : '' )+' data-id="' + verify[i] + '">' +
              '<picture><a href="/uploads/posts/' + verify[i] + '" data-fancybox="group"><img src="/uploads/posts/' + verify[i] + '" alt=""></a></picture>' +
              '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="verify"></button>' +
            '</li>'
          );
        }
      }

      // Основная галерея
      if (images.image5) {
        const image5 = images.image5.split(',_,');
        for (let i in image5) {
          uploadedGalleryCount++;

          let img = image5[i].replace(/\!active\!/, '');
          if (image5[i].indexOf('!active!') !== -1) {
            image5[i] = image5[i].replace(/\!active\!/, '');

            $('.images_list').append(
              '<li class="uploaded-photos__item active"'+( images_moderate.includes( img.split('/').pop() ) ?' style="background: #0080007a"' : '' )+' data-id="' + image5[i] + '">' +
                '<picture><a href="/uploads/posts/' + image5[i] + '" data-fancybox="group"><img src="/uploads/posts/' + image5[i] + '" alt=""></a></picture>' +
                '<div class="uploaded-photos__item-act make-main current"><svg><use xlink:href="/templates/' +dle_skin+'/img/sprite.svg#check-fill"></use></svg>Главная</div>' +
                '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type=""></button>' +
                '<span class="icon_move"></span>' +
              '</li>'
            );
            $('.main_foto').html('<img src="/uploads/posts/' + image5[i] + '" alt="">');
          } else {
            $('.images_list').append(
              '<li class="uploaded-photos__item"'+( images_moderate.includes( img.split('/').pop() ) ?' style="background: #0080007a"' : '' )+' data-id="' + image5[i] + '">' +
                '<picture><a href="/uploads/posts/' + image5[i] + '" data-fancybox="group"><img src="/uploads/posts/' + image5[i] + '" alt=""></a></picture>' +
                ( images_moderate.includes( img.split('/').pop() ) ? '' : '<div class="uploaded-photos__item-act make-main">Сделать главной</div>') +
                '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type=""></button>' +
                ( images_moderate.includes( img.split('/').pop() ) ? '' : '<span class="icon_move"></span>' ) +
              '</li>'
            );
          }
        }

        if (MAX_GALLERY_IMAGES && uploadedGalleryCount >= MAX_GALLERY_IMAGES) {
          $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr('disabled', 'disabled');
        }
      }

      // Видео
      if (images.video) {
        $('.resultvideo').html(
          '<video'+( images_moderate.includes( images.video.split('/').pop() ) ? ' style="background: #0080007a"' : '' )+' width="400" height="300" controls="controls"><source src="/uploads/files/' + images.video + '"></source></video>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video"></button>'
        );
        $('#xfupload_video .qq-upload-button, #xfupload_video .qq-upload-button input').attr('disabled', 'disabled');
      }

      // Видео верификации
      if (images['video-check']) {
        $('#xf_video_check').val(images['video-check']);
        $('.resultvideo_check').html(
          '<video width="400" height="300" controls="controls"><source src="/uploads/files/' + images['video-check'] + '"></source></video>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video_check"></button>'
        );
        $('#xfupload_video_check .qq-upload-button, #xfupload_video_check .qq-upload-button input').attr('disabled', 'disabled');
      }

      // Голос
      if (images.voice) {
        $('.resultvoice').html(
          '<audio src="/uploads/files/' + images.voice + '" controls="controls"></audio>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="voice"></button>'
        );
        $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').attr('disabled', 'disabled');
      }
    }

    // Сообщение об ошибке из шаблона
    if (typeof info !== 'undefined' && info) {
      DLEPush.error(info);
    }
  }

  // ============================================================
  // ОБЩИЕ ОБРАБОТЧИКИ ПОЛЕЙ
  // ============================================================
  $('.inputdigit input').on('keyup', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  $('.filling-section__masseuse_bl input').on('change', function () {
    if (this.checked) {
      $('.filling-section__masseuse_bl input').not(this).prop('checked', false);
    }
  });

  // Select2
  $('#xf_metro').select2({ placeholder: '---', allowClear: true });
  $('#xf_rayon').select2({ placeholder: '---', allowClear: true });

  function syncMetroRayon() {
    const $metro = $('.metroblock select');
    const $rayon = $('.raionblock select');
    const metroVal = $('#xf_metro').val();

    if (metroVal == 0) {
      $metro.prop('disabled', false).trigger('refresh');
      $rayon.prop('disabled', false).trigger('refresh');
      $('.raion_clear').show();
      $('.metroblock_clear').hide();
    } else {
      $metro.prop('disabled', false).trigger('refresh');
      $rayon.prop('disabled', true).trigger('refresh');
      $('.metroblock_clear').show();
      $('.raion_clear').hide();
    }
  }

  $('#xf_metro').on('change', syncMetroRayon);

  $('#xf_rayon').on('change', function () {
    if (this.value == 0) {
      $('.metroblock select,.raionblock select').prop('disabled', false).trigger('refresh');
      $('.metroblock_clear').hide();
      $('.raion_clear').show();
    } else {
      $('.metroblock select').prop('disabled', true).trigger('refresh');
      $('.raionblock select').prop('disabled', false).trigger('refresh');
      $('.metroblock_clear').hide();
      $('.raion_clear').show();
    }
  });

  $('.metroblock_clear, .raion_clear').on('click', function () {
    $(this).prev().find('select').val(0).trigger('change');
    $(this).hide();
  });

  // Время звонков
  $('select[name=time],select[name=time1]').on('change', function () {
    const time  = $('select[name=time]').val();
    const time1 = $('select[name=time1]').val();

    $('select[name=time1] option[disabled]').prop('disabled', false);

    if (time != '---' && time) {
      $('select[name=time1] option[value="' + time + '"]').prop('disabled', 'disabled');
    }

    if (time == 'Круглосуточно') {
      $('select[name=time1]').prop('disabled', true).val('---');
    } else {
      $('select[name=time1]').prop('disabled', false);
    }

    if (time1 != '---' && time1) {
      $('select[name=time] option[value="' + time1 + '"]').prop('disabled', 'disabled');
    }

    $('select[name=time],select[name=time1]').trigger('refresh');
  });

  // Выезд
  $("[name='xfield[viezd]']").on('change', function () {
    $('.viezdall input').prop('checked', this.checked);
  });

  $('.viezdall input').on('change', function () {
    $("[name='xfield[viezd]']").prop('checked', $('.viezdall input:checked').length);
  });

  // Теги — макс 4
  $('.filling-section__tags-list input').on('click', function () {
    if ($('.filling-section__tags-list input:checked').length > 4) {
      DLEPush.error('Всего можно выбрать 4 тега.');
      return false;
    }
  });

  // ============================================================
  // ВАЛИДАЦИЯ
  // ============================================================
  $('#entryform').on('submit', function (e) {

    const $form = $(this);
    const $btn  = $form.find('button[type=submit]');

    if ( $form.data('submitting') ) {
      return false;
    }

    // защита от двойной отправки
    if ($form.data('submitting')) {
      return false;
    }

    const required = {
      "select[name='xfield[nationality]']":    'Выберите национальность',
      "[name='xfield[vozrast]']":              'Введите возраст',
      "[name='xfield[rost]']":                 'Введите рост',
      "[name='xfield[ves]']":                  'Введите вес',
      "[name='xfield[razmer]']":               'Выберите размер груди',
      "select[name='xfield[svetvolos]']":      'Выберите цвет волос',
      "select[name='xfield[intim-strizhka]']": 'Выберите интимную стрижку',
      "[name='xfield[vneshnost]']":            'Выберите внешность',
      "select[name='xfield[teloslozhenie]']":  'Выберите телосложение'
    };

    const $mobile        = $('#entryform input[name="xfield[mobile]"]');
    const $allowMessager = $("[name='xfield[allow_messager]']");
    const $socialRow     = $('.filling-social-row');
    const $time          = $('select[name=time]');
    const $time1         = $('select[name=time1]');
    const $metro         = $('#xf_metro');
    const $rayon         = $('#xf_rayon');
    const $max           = $('[name="xfield[max]"]');

    const PRICE_FIELDS = ['chas', 'chas2', 'noch', 'apart-night', 'viezd1', 'viezd2', 'viezd3', 'viezd-night'];
    const APART_FIELDS = ['chas', 'chas2', 'noch', 'express', 'apart-night'];
    const VIEZD_FIELDS = ['viezd1', 'viezd2', 'viezd3', 'viezd-night'];

    function fieldVal(name) { return $("[name='xfield[" + name + "]']").val(); }
    function anyFilled(names) { return names.some(fieldVal); }

    // 1. Категория
    if (!$('.filling-section__masseuse_bl input:checked').length) {
      return fail($('.filling-section__masseuse_bl'), 'Выберите подходящую категорию для вашей анкеты');
    }

    // 2. Имя
    if ($('input[name=title]').val() == 0) {
      return fail($('input[name=title]'), 'Вы не заполнили имя');
    }

    // 3. Телефон / мессенджеры
    if (!$allowMessager.is(':checked') && $mobile.val().length !== 18) {
      return fail($mobile, 'Введите номер телефона');
    }

    if ($allowMessager.is(':checked') &&
        !$socialRow.find('input').filter(function () { return $(this).val().trim() !== ''; }).length) {
      return fail($socialRow, 'Укажите минимум 1 мессенджер');
    }

    if ($allowMessager.is(':checked') && [0, 18].indexOf($mobile.val().length) === -1) {
      return fail($mobile, 'Укажите номер телефона полностью или удалите полностью, если не нужен.');
    }

    // 4. Время звонков
    const timeVal  = $time.val();
    const time1Val = $time1.val();
    const timeInvalid =
      (timeVal !== '---' && time1Val === '---') ||
      (timeVal === '---' && time1Val !== '---') ||
      (timeVal === '---' && time1Val === '---');

    if (timeInvalid && timeVal !== 'Круглосуточно') {
      return fail($time, 'Укажите полностью время для звонков.');
    }

    // 5. Метро / район
    if (($metro.val() === '' || $metro.val() === '0') &&
        ($rayon.val() === '' || $rayon.val() === '0')) {
      return fail($metro, 'Выберите метро или район');
    }

    // 6. Цены
    if (!anyFilled(PRICE_FIELDS)) {
      return fail($("input[name='xfield[chas]']"), 'Заполните цены');
    }

    // 7. Апартаменты
    if ($("[name='xfield[apart]']:checked").length && !anyFilled(APART_FIELDS)) {
      return fail($("input[name='xfield[chas]']"), 'Укажите цены в апартаментах.');
    }

    if (!$("[name='xfield[apart]']:checked").length && anyFilled(APART_FIELDS)) {
      return fail($("[name='xfield[apart]']"),
        'У вас заполнены цены за апартаменты, необходимо отметить Апартаменты или удалить цены.');
    }

    // 8. Выезд
    if ($("[name='xfield[viezd]']:checked").length && !anyFilled(VIEZD_FIELDS)) {
      return fail($("input[name='xfield[chas]']"), 'Укажите цены за выезд.');
    }

    if (!$("[name='xfield[viezd]']:checked").length &&
        (fieldVal('viezd1') || fieldVal('viezd2') || fieldVal('viezd3'))) {
      return fail($("[name='xfield[viezd]']"),
        'У вас заполнены цены за выезд, необходимо отметить места выезда или удалить цены.');
    }

    // 9. check_price()
    const priceError = check_price();
    if (priceError) {
      scrollToEl($('.filling-section__prices-tables').first());
      DLEPush.error(priceError);
      return false;
    }

    // 10. Услуги
    if (!$('.filling-section__services input:checked').length) {
      return fail($('.filling-section__services'), 'Укажите услуги');
    }

    // 11. Фото
    if (uploadedGalleryCount < 3) {
      return fail($('.filling-section__add-photos'), 'Минимальное количество фотографий для страницы анкеты - 3');
    }

    // 12. Главное фото
    if (!$('.make-main.current').length) {
      return fail($('.filling-section__add-photos'), 'Выберите главное фото.');
    }

    // 13. Max
    if ($max.val().length > 0 && !$max.val().trim().startsWith('https://max.ru/')) {
      return fail($max, 'В форму мессенджера Max нужно вставить ссылку из вашего аккаунта в приложении Max');
    }

    if ($('#xf_video_check').val() == "" && !IS_EDIT) { 
      return fail($("#video-check"), 'Для добавления анкеты, вам необходимо подтвердить фотографии загрузкой видеопроходки.');
    }

    // 14. Обязательные select-поля
    for (let selector in required) {
      const $el = $(selector);
      if ($el.val() == 0 || !$el.val()) {
        return fail($el, required[selector]);
      }
    }


    ShowLoading("");
    $form.data('submitting', true);
    $btn.prop('disabled', true).addClass('is-loading');

    setTimeout(function () {
      if ($form.data('submitting')) {
        $form.data('submitting', false);
        $btn.prop('disabled', false).removeClass('is-loading');
        HideLoading();
      }
    }, 15000); 

  });

  // ============================================================
  // ФАБРИКА ЗАГРУЗЧИКОВ
  // ============================================================
  function createUploader(cfg) {
    let uploader;

    // ---- Сообщения ----
    const messages = {
      typeError:    'Файл {file} имеет неверное расширение. Только {extensions} разрешены к загрузке.',
      sizeError:    'Файл {file} слишком большого размера, максимально допустимый размер файлов: {sizeLimit}.',
      minSizeError: 'Изображение {file} слишком маленького размера, минимально допустимый размер изображения: {minSizeLimit}.',
      emptyError:   'Файл {file} пустой, выберите файлы повторно.'
    };

    // ---- Шаблон ----

    const template =
      '<div class="qq-uploader">' +
        '<div class="qq-upload-drop-area"><span></span></div>' +
        '<div class="upload-files-area">' +
          '<label class="file-input">' +
            '<div class="main-button file-input-button qq-upload-button"></div>' +
          '</label>' +
          '<div id="' + cfg.uploadedId + '" style="min-height: 2px;"></div>' +
          '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div>' +
      '</div>';

    // ---- Отмена загрузки ----
    $(document).on('click', cfg.removeSelector, function () {
      const $el = $(this);
      uploader._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    // ---- Создание загрузчика ----
    uploader = new qq.FileUploader({
      element: document.getElementById(cfg.elementId),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: cfg.multiple,
      allowdrop: cfg.allowdrop !== false,
      encoding: 'multipart',
      sizeLimit: 0,
      allowedExtensions: cfg.extensions,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: cfg.area,
        author: cfg.author || '',
        xfname: cfg.xfname
      },
      template: template,

      onSubmit: function () {
        if (cfg.onSubmit && cfg.onSubmit() === false) return false;
        ShowLoading('');
      },

      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },

      onComplete: function (id, fileName, response) {
        if (cfg.onComplete) cfg.onComplete();
        HideLoading();

        if (!response.success) {
          $('#uploadfile-' + id + ' .qq-status').html('error');
          DLEPush.error((cfg.errorPrefix || '') + (response.error || ''));
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () { $('#uploadfile-' + id).fadeOut('slow'); }, 4000);
          return;
        }

        const returnval = cfg.multiple
          ? response.xfvalue.split('|')[0]
          : response.xfvalue;

        $('#uploadfile-' + id + ' .qq-status').html('Успешно');
        cfg.onSuccess(id, returnval);

        setTimeout(function () {
          $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
        }, 1000);
      },

      messages: messages,
      debug: false
    });

    return uploader;
  }

  // ============================================================
  // ЗАГРУЗЧИК: ОСНОВНАЯ ГАЛЕРЕЯ
  // ============================================================
  if ($('#xfupload_images').length) {
    createUploader({
      elementId:       'xfupload_images',
      uploadedId:      'uploadedfile_images',
      removeSelector:  '.upload-remove-images',
      xfname:          'images',
      area:            'xfieldsimagegalery',
      extensions:      ['webp', 'jpg', 'jpeg', 'png'],
      multiple:        true,

      onSubmit: function () {
        galleryQueueCount++;
        if (MAX_GALLERY_IMAGES &&
            (uploadedGalleryCount + galleryQueueCount) > MAX_GALLERY_IMAGES) {
          galleryQueueCount--;
          $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr('disabled', 'disabled');
          return false;
        }
      },

      onComplete: function () {
        galleryQueueCount--;
      },

      onSuccess: function (id, returnval) {
        uploadedGalleryCount++;

        const fieldvalue = $('#xf_images').val();
        $('.images_list').append(
          '<li class="uploaded-photos__item active" data-id="' + returnval + '">' +
            '<picture><a href="/uploads/posts/' + returnval + '" data-fancybox="group"><img src="/uploads/posts/' + returnval + '" alt=""></a></picture>' +
            '<div class="uploaded-photos__item-act make-main">Сделать главной</div>' +
            '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type=""></button>' +
            '<span class="icon_move"></span>' +
          '</li>'
        );

        $('#xf_images').val(fieldvalue === '' ? returnval : fieldvalue + ',_,' + returnval);

        if (MAX_GALLERY_IMAGES && uploadedGalleryCount === MAX_GALLERY_IMAGES) {
          $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr('disabled', 'disabled');
        }
      },

      errorPrefix: 'Фото не загружено, '
    });
  }

  // ============================================================
  // ЗАГРУЗЧИК: ФОТО ВЕРИФИКАЦИИ
  // ============================================================
  if ($('#verifyimages').length) {
    createUploader({
      elementId:       'verifyimages',
      uploadedId:      'uploadedfile_verifyimages',
      removeSelector:  '.upload-remove-verify',
      xfname:          'verify',
      area:            'xfieldsimagegalery',
      extensions:      ['webp', 'jpg', 'jpeg', 'png'],
      multiple:        true,

      onSubmit: function () {
        verifyQueueCount++;
        if (MAX_VERIFY_IMAGES && (uploadedVerifyCount + verifyQueueCount) > MAX_VERIFY_IMAGES) {
          verifyQueueCount--;
          $('#verifyimages .qq-upload-button, #verifyimages .qq-upload-button input').attr('disabled', 'disabled');
          return false;
        }
      },

      onComplete: function () {
        verifyQueueCount--;
      },

      onSuccess: function (id, returnval) {
        uploadedVerifyCount++;

        const fieldvalue = $('#xf_verifyimages').val();
        $('.verifi_photos').append(
          '<li class="uploaded-photos__item active" data-id="' + returnval + '">' +
            '<picture><a href="/uploads/posts/' + returnval + '" data-fancybox="group"><img src="/uploads/posts/' + returnval + '" alt=""></a></picture>' +
            '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="verify"></button>' +
          '</li>'
        );

        $('#xf_verifyimages').val(fieldvalue === '' ? returnval : fieldvalue + ',_,' + returnval);

        if (MAX_VERIFY_IMAGES && uploadedVerifyCount === MAX_VERIFY_IMAGES) {
          $('#verifyimages .qq-upload-button, #verifyimages .qq-upload-button input').attr('disabled', 'disabled');
        }
      },

      errorPrefix: 'Фото не загружено'
    });
  }

  // ============================================================
  // ЗАГРУЗЧИК: ВИДЕО
  // ============================================================
  if ($('#xfupload_video').length) {
    createUploader({
      elementId:       'xfupload_video',
      uploadedId:      'uploadedfile_video',
      removeSelector:  '.upload-remove-video',
      xfname:          'video',
      area:            'xfieldsfile',
      author:          'admin',
      extensions:      ['mp4', 'flv', 'webm', 'mov'],
      multiple:        false,

      onSuccess: function (id, returnval) {
        $('#xf_video').val(returnval);
        $('.resultvideo').html(
          '<video width="400" height="300" controls="controls"><source src="/uploads/files/' + returnval + '"></source></video>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video"></button>'
        );
        $('#xfupload_video .qq-upload-button, #xfupload_video .qq-upload-button input').attr('disabled', 'disabled');
      }
    });

    if ($('#xf_video').val() !== '') {
      $('#xfupload_video .qq-upload-button, #xfupload_video .qq-upload-button input').attr('disabled', 'disabled');
    }
  }

  // ============================================================
  // ЗАГРУЗЧИК: ВИДЕО ВЕРИФИКАЦИИ
  // ============================================================
  if ($('#xfupload_video_check').length) {
    createUploader({
      elementId:       'xfupload_video_check',
      uploadedId:      'uploadedfile_video',
      removeSelector:  '.upload-remove-video_check',
      xfname:          'video-check',
      area:            'xfieldsfile',
      author:          'admin',
      extensions:      ['mp4', 'flv', 'webm', 'mov'],
      multiple:        false,

      onSuccess: function (id, returnval) {
        $('#xf_video_check').val(returnval);
        $('.resultvideo_check').html(
          '<video width="400" height="300" controls="controls"><source src="/uploads/files/' + returnval + '"></source></video>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video_check"></button>'
        );
        $('#xfupload_video_check .qq-upload-button, #xfupload_video_check .qq-upload-button input').attr('disabled', 'disabled');
      }
    });

    if ($('#xf_video_check').val() !== '') {
      $('#xfupload_video_check .qq-upload-button, #xfupload_video_check .qq-upload-button input').attr('disabled', 'disabled');
    }
  }

  // ============================================================
  // ЗАГРУЗЧИК: ГОЛОС
  // ============================================================
  if ($('#xfupload_voice').length) {
    createUploader({
      elementId:       'xfupload_voice',
      uploadedId:      'uploadedfile_video',
      removeSelector:  '.upload-remove-voice',
      xfname:          'voice',
      area:            'xfieldsfile',
      author:          'admin',
      extensions:      ['mp3', 'm4a', 'ogg', 'wav'],
      multiple:        false,

      onSuccess: function (id, returnval) {
        $('#xf_voice').val(returnval);
        $('.resultvoice').html(
          '<audio src="/uploads/files/' + returnval + '" controls></audio>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="voice"></button>'
        );
        $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').attr('disabled', 'disabled');
      }
    });

    if ($('#xf_voice').val() !== '') {
      $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').attr('disabled', 'disabled');
    }
  }

  // ============================================================
  // УДАЛЕНИЕ ЗАГРУЖЕННЫХ ФАЙЛОВ
  // ============================================================
  $(document).on('click', '.uploaded-photos__item-remove', function () {
    const that = this;
    const type = $(this).data('type');
    const $li = $(that).closest('li');

    if (type === 'verify') {
      deleteVerifyImage('verify', $li.data('id'), that);
      return false;
    }

    if (type === 'voice') {
      DLEconfirm('Вы действительно хотите удалить голосовое сообщение?', dle_confirm, function () {
        function reset() {
          $('.resultvoice').html('');
          $('#xf_voice').val('');
          $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').removeAttr('disabled');
        }
        if (NEWS_ID) {
          $.post(AJAX_URL, { mod: 'upload_new', deletevoice: 1, news_id: NEWS_ID }, function (data) {
            if (data === 'ok') reset();
            else DLEPush.error('Произошла ошибка');
          });
        } else {
          reset();
        }
      });
      return false;
    }

    if (type === 'video' || type === 'video_check') {
      const isCheck = type === 'video_check';
      const resultSel   = isCheck ? '.resultvideo_check'    : '.resultvideo';
      const fieldSel    = isCheck ? '#xf_video_check'       : '#xf_video';
      const uploaderSel = isCheck ? '#xfupload_video_check' : '#xfupload_video';
      const param       = isCheck ? 'deletevideocheck'      : 'deletevideo';

      DLEconfirm('Вы действительно хотите удалить видео?', dle_confirm, function () {
        function reset() {
          $(resultSel).html('');
          $(fieldSel).val('');
          $(uploaderSel + ' .qq-upload-button, ' + uploaderSel + ' .qq-upload-button input').removeAttr('disabled');
        }
        if (NEWS_ID) {
          $.post(AJAX_URL, { mod: 'upload_new', [param]: 1, news_id: NEWS_ID }, function (data) {
            if (data === 'ok') reset();
            else DLEPush.error('Произошла ошибка');
          });
        } else {
          reset();
        }
        if (!isCheck) $('.delete_video').parent().remove();
      });
      return false;
    }

    // Обычное фото
    deleteGalleryImage('images', $li.data('id'), that);
    return false;
  });

  // ============================================================
  // ВЫБОР ГЛАВНОГО ФОТО
  // ============================================================
  $(document).on('click', '.make-main', function () {
    const that = this;
    const id = $(this).closest('li').data('id');
    const img_url = $(that).closest('li').find('img').prop('src');

    function setMain() {
      $('.make-main.current').removeClass('current').text('Сделать главной');
      $('.uploaded-photos__item.active').removeClass('active');
      $(that).closest('li').addClass('active');

      $(that).addClass('current').html('<svg><use xlink:href="/templates/' +dle_skin+'/img/sprite.svg#check-fill"></use></svg>Главная');
      $('.main_foto').html('<img src="' + img_url + '" alt="">');
      $('#xf_primary').val(img_url);
      DLEPush.info('Главное фото изменено!');
    }

    if (IS_EDIT && id && location.href.indexOf('/panel/add') === -1) {
      $.post(UPLOAD_URL, { selectedImages: 1, name: id, news_id: NEWS_ID }, function (data) {
        if (data === 'ok') {
          setMain();
        } else {
          DLEPush.error('Произошла ошибка');
        }
      });
    } else {
      setMain();
    }

    return false;
  });

}); // end $(function)


function check_price() {
    // Получаем значения
    let chas = parseInt($("[name='xfield[chas]']").val()) || 0;
    let chas2 = parseInt($("[name='xfield[chas2]']").val()) || 0;
    let noch = parseInt($("[name='xfield[noch]']").val()) || 0; 
    let viezd1 = parseInt($("[name='xfield[viezd1]']").val()) || 0;
    let viezd2 = parseInt($("[name='xfield[viezd2]']").val()) || 0;
    let viezd3 = parseInt($("[name='xfield[viezd3]']").val()) || 0;
    
    // Проверяем, заполнено ли поле (не 0)
    let hasChas = chas > 0;
    let hasChas2 = chas2 > 0;
    let hasNoch = noch > 0;
    let hasViezd1 = viezd1 > 0;
    let hasViezd2 = viezd2 > 0;
    let hasViezd3 = viezd3 > 0;
    
    // ============ ПРОВЕРКИ ДЛЯ АПАРТАМЕНТОВ ============
    
    // 1 час: проверяем только если поле заполнено
    if (hasChas) {
        if (chas < 2000) {
            return "Стоимость за 1 час не может быть меньше 2000 рублей";
        }
        if (chas > 100000) {
            return "Стоимость за 1 час не может быть больше 100000 рублей";
        }
    }
    
    // 2 часа: проверяем только если поле заполнено
    if (hasChas2) {
        if (chas2 < 4000) {
            return "Стоимость за 2 часа не может быть меньше 4000 рублей";
        }
        if (chas2 > 200000) {
            return "Стоимость за 2 часа не может быть больше 200000 рублей";
        }
    }
    
    // Ночь: проверяем только если поле заполнено
    if (hasNoch) {
        if (noch < 10000) {
            return "Стоимость за ночь не может быть меньше 10000 рублей";
        }
        if (noch > 500000) {
            return "Стоимость за ночь не может быть больше 500000 рублей";
        }
    }
    
    // Логика: 1 час < 2 часа < ночь (проверяем только заполненные поля)
    if (hasChas && hasChas2 && chas >= chas2) {
        return "Стоимость за 1 час не может быть больше или равна стоимости за 2 часа";
    }
    if (hasChas2 && hasNoch && chas2 >= noch) {
        return "Стоимость за 2 часа не может быть больше или равна стоимости за ночь";
    }
    if (hasChas && hasNoch && chas >= noch) {
        return "Стоимость за 1 час не может быть больше или равна стоимости за ночь";
    }
    
    // ============ ПРОВЕРКИ ДЛЯ ВЫЕЗДА ============
    
    // Выезд 1 час: проверяем только если поле заполнено
    if (hasViezd1) {
        if (viezd1 < 2000) {
            return "Стоимость выезда за 1 час не может быть меньше 2000 рублей";
        }
        if (viezd1 > 150000) {
            return "Стоимость выезда за 1 час не может быть больше 150000 рублей";
        }
    }
    
    // Выезд 2 часа: проверяем только если поле заполнено
    if (hasViezd2) {
        if (viezd2 < 4000) {
            return "Стоимость выезда за 2 часа не может быть меньше 4000 рублей";
        }
        if (viezd2 > 300000) {
            return "Стоимость выезда за 2 часа не может быть больше 300000 рублей";
        }
    }
    
    // Выезд ночь: проверяем только если поле заполнено
    if (hasViezd3) {
        if (viezd3 < 10000) {
            return "Стоимость выезда за ночь не может быть меньше 10000 рублей";
        }
        if (viezd3 > 500000) {
            return "Стоимость выезда за ночь не может быть больше 500000 рублей";
        }
    }
    
    // Логика для выезда: 1 час < 2 часа < ночь (проверяем только заполненные поля)
    if (hasViezd1 && hasViezd2 && viezd1 >= viezd2) {
        return "Стоимость выезда за 1 час не может быть больше или равна стоимости за 2 часа";
    }
    if (hasViezd2 && hasViezd3 && viezd2 >= viezd3) {
        return "Стоимость выезда за 2 часа не может быть больше или равна стоимости за ночь";
    }
    if (hasViezd1 && hasViezd3 && viezd1 >= viezd3) {
        return "Стоимость выезда за 1 час не может быть больше или равна стоимости за ночь";
    }
    
    return false;
}
// ============================================================
// ГЛОБАЛЬНЫЕ ФУНКЦИИ УДАЛЕНИЯ
// ============================================================

/**
 * Удаляет изображение верификации.
 */
window.deleteVerifyImage = function (xfname, xfvalue, that) {
  DLEconfirm('Вы действительно хотите удалить изображение?', dle_info, function () {
    ShowLoading('');
    $.post(ANKETA_UPLOAD_URL, {
      subaction: 'deluploads_verify',
      news_id: NEWS_ID,
      author: '',
      'images[]': xfvalue
    }, function () {
      HideLoading('');
      $(that).closest('li').remove();
      uploadedVerifyCount--;
      window.syncImagesField('verifyimages');
      if (MAX_VERIFY_IMAGES && uploadedVerifyCount < MAX_VERIFY_IMAGES) {
        $('#xfupload_' + xfname + ' .qq-upload-button, #xfupload_' + xfname + ' .qq-upload-button input').removeAttr('disabled');
      }
    });
  });
  return false;
};

/**
 * Удаляет изображение из основной галереи.
 */
window.deleteGalleryImage = function (xfname, xfvalue, that) {
  DLEconfirm('Вы действительно хотите удалить изображение?', dle_info, function () {
    ShowLoading('');

    if ($(that).closest('li').find('.make-main').hasClass('current')) {
      $('.main_foto').html('');
    }

    $.post(ANKETA_UPLOAD_URL, {
      subaction: 'deluploads',
      news_id: NEWS_ID,
      author: '',
      'images[]': xfvalue
    }, function () {
      HideLoading('');
      $(that).closest('li').remove();
      uploadedGalleryCount--;
      window.syncImagesField('images');
      $('#xfupload_' + xfname + ' .qq-upload-button, #xfupload_' + xfname + ' .qq-upload-button input').removeAttr('disabled');
    });
  });
  return false;
};

/**
 * Синхронизирует скрытое поле #xf_<name> со списком фото в DOM.
 */
window.syncImagesField = function (xfname) {

  const order = [];

  if( xfname == 'images' )
    $('.images_list .uploaded-photos__item').each(function () {
      order.push($(this).data('id').toString().trim());
    });
  else
    $('.verifi_photos .uploaded-photos__item').each(function () {
      order.push($(this).data('id').toString().trim());
    });

  $('#xf_' + xfname).val(order.join(',_,'));
};