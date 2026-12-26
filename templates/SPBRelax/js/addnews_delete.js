$(function () {
  // ============================================================
  // КОНСТАНТЫ
  // ============================================================
  const AJAX_URL = '/index.php?controller=ajax';
  const UPLOAD_URL = AJAX_URL + '&mod=upload_new';
  const USER_HASH_IMAGES = 'b10a1904cad032178c33fb5fa35de3dc04af3862';
  const USER_HASH_FILES = '0ddf780cb802089d73f15e05add005af93cf346d';
  const IMAGE_EXTENSIONS = ['webp', 'jpg', 'jpeg', 'png'];
  const VIDEO_EXTENSIONS = ['mp4', 'flv', 'webm', 'mov'];
  const AUDIO_EXTENSIONS = ['mp3', 'm4a', 'ogg', 'wav'];
  const DEFAULT_UPLOAD_MESSAGES = {
    typeError: 'Файл {file} имеет неверное расширение. Только {extensions} разрешены к загрузке.',
    sizeError: 'Файл {file} слишком большого размера, максимально допустимый размер файлов: {sizeLimit}.',
    minSizeError: 'Изображение {file} слишком маленького размера, минимально допустимый размер изображения: {minSizeLimit}.',
    emptyError: 'Файл {file} пустой, выберите файлы повторно.'
  };

  // ============================================================
  // СОРТИРОВКА ФОТОГРАФИЙ
  // ============================================================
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

        const joined = images_sort_save;
        $('#xf_images').val(joined.join(',_,'));

        $.post(UPLOAD_URL, {
          subaction: 'sorting_photo',
          images: joined.join('|||'),
          news_id: NEWS_ID,
          author: ''
        });
      }
    });
  }

  // ============================================================
  // КАРТА (Яндекс.Карты)
  // ============================================================
  let placemark;
  let map = false;

  function updateBxItemValue(val) {
    $('#value_map_yandex').val(val);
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

        const coords = firstGeoObject.geometry.getCoordinates();
        map.panTo(coords);
        placemark.geometry.setCoordinates(coords);
        updateBxItemValue(coords.join(','));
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
          '<svg class="map-icon"><use xlink:href="/templates/'+dle_skin+'/img/sprite.svg#location"></use></svg>'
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
  // ВАЛИДАЦИЯ ФОРМЫ
  // ============================================================
  $('.inputdigit input').on('keyup', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
  });

  $('.filling-section__masseuse_bl input').on('change', function () {
    if (this.checked) {
      $('.filling-section__masseuse_bl input').not(this).prop('checked', false);
    }
  });

  function scrollToEl($el) {
    $('html,body').stop().animate({ scrollTop: $el.offset().top - 70 }, 1100);
  }

  function checkPrice() {
    // Функция check_price объявлена где-то в другом месте (глобально)
    return typeof check_price === 'function' ? check_price() : false;
  }

  $('button[type=submit].filling-profile__save').on('click', function () {
    const required = {
      "select[name='xfield[nationality]']": 'Выберите национальность',
      "[name='xfield[vozrast]']": 'Выберите возраст',
      "[name='xfield[rost]']": 'Выберите рост',
      "[name='xfield[ves]']": 'Выберите вес',
      "[name='xfield[razmer]']": 'Выберите размер груди',
      "select[name='xfield[svetvolos]']": 'Выберите цвет волос',
      "select[name='xfield[intim-strizhka]']": 'Выберите интимную стрижку',
      "select[name='xfield[vneshnost]']": 'Выберите внешность',
      "select[name='xfield[teloslozhenie]']": 'Выберите телосложение'
    };

    const $mobile = $('#entryform input[name="xfield[mobile]"]');
    const $allowMessager = $("[name='xfield[allow_messager]']");
    const $socialRow = $('.filling-social-row');
    const $time = $('select[name=time]');
    const $time1 = $('select[name=time1]');
    const $metro = $('#xf_metro');
    const $rayon = $('#xf_rayon');
    const priceFields = ['chas', 'chas2', 'noch', 'apart-night', 'viezd1', 'viezd2', 'viezd3', 'viezd-night'];
    const apartFields = ['chas', 'chas2', 'noch', 'express', 'apart-night'];
    const viezdFields = ['viezd1', 'viezd2', 'viezd3', 'viezd-night'];
    const $maxField = $('[name="xfield[max]"]');

    function fieldVal(name) {
      return $(`[name='xfield[${name}]']`).val();
    }

    function anyFilled(names) {
      return names.some((n) => fieldVal(n));
    }

    function fail($el, msg) {
      scrollToEl($el);
      DLEPush.error(msg);
      return false;
    }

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
      !$socialRow.find('input').filter(function () { return $(this).val().trim() !== ''; }).length
    ) {
      return fail($socialRow, 'Укажите минимум 1 мессенджер');
    }

    if ($allowMessager.is(':checked') && [0, 18].indexOf($mobile.val().length) === -1) {
      return fail($mobile, 'Укажите номер телефона полностью или удалите полностью, если не нужен.');
    }

    // 4. Время для звонков
    const timeVal = $time.val();
    const time1Val = $time1.val();
    const timeInvalid =
      (timeVal !== '---' && time1Val === '---') ||
      (timeVal === '---' && time1Val !== '---') ||
      (timeVal === '---' && time1Val === '---');

    if (timeInvalid && timeVal !== 'Круглосуточно') {
      return fail($time, 'Укажите полностью время для звонков.');
    }

    // 5. Метро / район
    if (($metro.val() === '' || $metro.val() === '0') && ($rayon.val() === '' || $rayon.val() === '0')) {
      return fail($metro, 'Выберите метро или район');
    }

    // 6. Цены
    if (!anyFilled(priceFields)) {
      return fail($("input[name='xfield[chas]']"), 'Заполните цены');
    }

    // 7. Апартаменты
    if ($("[name='xfield[apart]']:checked").length && !anyFilled(apartFields)) {
      return fail($("input[name='xfield[chas]']"), 'Укажите цены в апартаментах.');
    }

    if (!$("[name='xfield[apart]']:checked").length && anyFilled(apartFields)) {
      return fail($("input[name='xfield[apart]']"), 'У вас заполнены цены за апартаменты, необходимо отметить Апартаменты или удалить цены.');
    }

    // 8. Выезд
    if ($("[name='xfield[viezd]']:checked").length && !anyFilled(viezdFields)) {
      return fail($("input[name='xfield[chas]']"), 'Укажите цены за выезд.');
    }

    if (!$("[name='xfield[viezd]']:checked").length &&
      (fieldVal('viezd1') || fieldVal('viezd2') || fieldVal('viezd3'))
    ) {
      return fail($("input[name='xfield[viezd]']"), 'У вас заполнены цены за выезд, необходимо отметить места выезда или удалить цены.');
    }

    // 9. Проверка цены (внешняя функция)
    const priceError = checkPrice();
    if (priceError) {
      scrollToEl($('.filling-section__prices-tables').first());
      DLEalert(priceError, dle_info);
      return false;
    }

    // 10. Услуги
    if (!$('.filling-section__services input:checked').length) {
      return fail($('.filling-section__services'), 'Укажите услуги');
    }

    // 11. Фотографии
    if (totaluploaded_59b514174bffe4ae402b3d63aad79fe0 < 3) {
      DLEalert('Минимальное количество фотографий для страницы анкеты - 3', dle_info);
      return fail($('.filling-section__add-photos'), 'Минимальное количество фотографий для страницы анкеты - 3');
    }

    // 12. Главное фото
    if (!$('.make-main.current').length) {
      return fail($('.filling-section__add-photos'), 'Выберите главное фото.');
    }

    // 13. Max мессенджер
    if ($maxField.val().length > 0 && !$maxField.val().trim().startsWith('https://max.ru/')) {
      return fail($maxField, 'В форму мессенджера Max нужно вставить ссылку из вашего аккаунта в приложении Max');
    }

    // 14. Обязательные select-поля
    for (const selector in required) {
      const $el = $(selector);
      if ($el.val() == 0 || !$el.val()) {
        return fail($el, required[selector]);
      }
    }
  });

  // ============================================================
  // ЗАГРУЗКА ИЗОБРАЖЕНИЙ (галерея)
  // ============================================================
  if ($('#xfupload_images').length) {
    let uploader;

    $(document).on('click', '.upload-remove-images', function () {
      const $el = $(this);
      uploader._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    uploader = new qq.FileUploader({
      element: document.getElementById('xfupload_images'),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: true,
      encoding: 'multipart',
      allowedExtensions: IMAGE_EXTENSIONS,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: 'xfieldsimagegalery',
        author: '',
        xfname: 'images',
        user_hash: USER_HASH_IMAGES
      },
      template:
        '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area"><label class="file-input"><div class="main-button file-input-button qq-upload-button"></div></label><div class="upload-files-description"></div>' +
        '<div id="uploadedfile_images" style="min-height: 2px;"></div>' +
        '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div></div>',
      onSubmit: function () {
        totalqueue_59b514174bffe4ae402b3d63aad79fe0++;
        if (maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 &&
          (totaluploaded_59b514174bffe4ae402b3d63aad79fe0 + totalqueue_59b514174bffe4ae402b3d63aad79fe0) > maxallowfiles_59b514174bffe4ae402b3d63aad79fe0) {
          totalqueue_59b514174bffe4ae402b3d63aad79fe0--;
          $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr('disabled', 'disabled');
          return false;
        }
        ShowLoading('');
      },
      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },
      onComplete: function (id, fileName, response) {
        totalqueue_59b514174bffe4ae402b3d63aad79fe0--;
        HideLoading();

        if (!response.success) {
          $('#uploadfile-' + id + ' .qq-status').html('error');
          DLEalert('Фото не загружено, ' + response.error, dle_info);
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () {
            $('#uploadfile-' + id).fadeOut('slow');
          }, 4000);
          return;
        }

        totaluploaded_59b514174bffe4ae402b3d63aad79fe0++;
        const returnval = response.xfvalue.split('|')[0];

        $('#uploadfile-' + id + ' .qq-status').html('Успешно');
        $('.images_list').append(
          '<li class="uploaded-photos__item active" data-id="' + returnval + '">' +
          '<picture><a href="/uploads/posts/' + returnval + '" data-fancybox="group"><img src="/uploads/posts/' + returnval + '" alt=""></a></picture>' +
          '<div class="uploaded-photos__item-act make-main">Сделать главной</div>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type=""></button>' +
          '<span class="icon_move"></span></li>'
        );

        const fieldvalue = $('#xf_images').val();
        $('#xf_images').val(fieldvalue === '' ? returnval : fieldvalue + ',_,' + returnval);

        if (maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 &&
          totaluploaded_59b514174bffe4ae402b3d63aad79fe0 === maxallowfiles_59b514174bffe4ae402b3d63aad79fe0) {
          $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr('disabled', 'disabled');
        }

        setTimeout(function () {
          $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
        }, 1000);
      },
      messages: DEFAULT_UPLOAD_MESSAGES,
      debug: false
    });
  }

  // ============================================================
  // ЗАГРУЗКА ФОТО ВЕРИФИКАЦИИ
  // ============================================================
  if ($('#verifyimages').length) {
    let verifyimagesfileupload;

    $(document).on('click', '.upload-remove-verify', function () {
      const $el = $(this);
      verifyimagesfileupload._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    verifyimagesfileupload = new qq.FileUploader({
      element: document.getElementById('verifyimages'),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: true,
      allowdrop: true,
      encoding: 'multipart',
      allowedExtensions: IMAGE_EXTENSIONS,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: 'xfieldsimagegalery',
        author: '',
        xfname: 'verify',
        user_hash: USER_HASH_IMAGES
      },
      template:
        '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area"><label class="file-input"><div class="main-button file-input-button qq-upload-button"></div></label><div class="upload-files-description"></div>' +
        '<div id="uploadedfile_verifyimages" style="min-height: 2px;"></div>' +
        '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div></div>',
      onSubmit: function () {
        total_verifyimages++;
        if (maxallowfiles_verifyimages && (totaluploaded_verifyimages + total_verifyimages) > maxallowfiles_verifyimages) {
          total_verifyimages--;
          $('#verifyimages .qq-upload-button, #verifyimages .qq-upload-button input').attr('disabled', 'disabled');
          return false;
        }
        ShowLoading('');
      },
      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },
      onComplete: function (id, fileName, response) {
        total_verifyimages--;
        HideLoading();

        if (!response.success) {
          $('#uploadfile-' + id + ' .qq-status').html('error');
          DLEalert('Фото не загружено', dle_info);
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () { $('#uploadfile-' + id).fadeOut('slow'); }, 4000);
          return;
        }

        totaluploaded_verifyimages++;
        const returnval = response.xfvalue.split('|')[0];

        $('#uploadfile-' + id + ' .qq-status').html('Успешно');
        $('.verifi_photos').append(
          '<li class="uploaded-photos__item active" data-id="' + returnval + '">' +
          '<picture><a href="/uploads/posts/' + returnval + '" data-fancybox="group"><img src="/uploads/posts/' + returnval + '" alt=""></a></picture>' +
          '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="verify"></button></li>'
        );

        const fieldvalue = $('#xf_verifyimages').val();
        $('#xf_verifyimages').val(fieldvalue === '' ? returnval : fieldvalue + ',_,' + returnval);

        if (maxallowfiles_verifyimages && totaluploaded_verifyimages === maxallowfiles_verifyimages) {
          $('#verifyimages .qq-upload-button, #verifyimages .qq-upload-button input').attr('disabled', 'disabled');
        }

        setTimeout(function () {
          $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
        }, 1000);
      },
      messages: DEFAULT_UPLOAD_MESSAGES,
      debug: false
    });
  }

  // ============================================================
  // ЗАГРУЗКА ВИДЕО (основное)
  // ============================================================
  if ($('#xfupload_video').length) {
    let video_uploader;

    $(document).on('click', '.upload-remove-video', function () {
      const $el = $(this);
      video_uploader._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    video_uploader = new qq.FileUploader({
      element: document.getElementById('xfupload_video'),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: false,
      allowdrop: true,
      encoding: 'multipart',
      sizeLimit: 0,
      allowedExtensions: VIDEO_EXTENSIONS,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: 'xfieldsfile',
        author: 'admin',
        xfname: 'video',
        user_hash: USER_HASH_FILES
      },
      template:
        '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area"><label class="file-input"><div class="main-button file-input-button qq-upload-button"></div></label>' +
        '<div id="uploadedfile_video" style="min-height: 2px;"></div>' +
        '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div></div>',
      onSubmit: function () { ShowLoading(''); },
      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },
      onComplete: function (id, fileName, response) {
        HideLoading();
        if (response.success) {
          const returnval = response.xfvalue;
          $('#uploadfile-' + id + ' .qq-status').html('Успешно');
          $('#xf_video').val(returnval);
          $('.resultvideo').html(
            '<video width="400" height="300" controls="controls"><source src="/uploads/files/' + returnval + '"></source></video>' +
            '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video"></button>'
          );
          $('#xfupload_video .qq-upload-button, #xfupload_video .qq-upload-button input').attr('disabled', 'disabled');
          setTimeout(function () {
            $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
          }, 1000);
        } else {
          $('#uploadfile-' + id + ' .qq-status').html('завершилось ошибкой');
          DLEalert('Завершилось ошибкой' + response.error, dle_info);
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () { $('#uploadfile-' + id).fadeOut('slow'); }, 4000);
        }
      },
      messages: DEFAULT_UPLOAD_MESSAGES,
      debug: false
    });

    if ($('#xf_video').val() !== '') {
      $('#xfupload_video .qq-upload-button, #xfupload_video .qq-upload-button input').attr('disabled', 'disabled');
    }
  }

  // ============================================================
  // ЗАГРУЗКА ВИДЕО ВЕРИФИКАЦИИ
  // ============================================================
  if ($('#xfupload_video_check').length) {
    let video_uploader_check;

    $(document).on('click', '.upload-remove-video_check', function () {
      const $el = $(this);
      video_uploader_check._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    video_uploader_check = new qq.FileUploader({
      element: document.getElementById('xfupload_video_check'),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: false,
      allowdrop: true,
      encoding: 'multipart',
      sizeLimit: 0,
      allowedExtensions: VIDEO_EXTENSIONS,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: 'xfieldsfile',
        author: 'admin',
        xfname: 'video-check',
        user_hash: USER_HASH_FILES
      },
      template:
        '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area"><label class="file-input"><div class="main-button file-input-button qq-upload-button"></div></label>' +
        '<div id="uploadedfile_video" style="min-height: 2px;"></div>' +
        '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div></div>',
      onSubmit: function () { ShowLoading(''); },
      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },
      onComplete: function (id, fileName, response) {
        HideLoading();
        if (response.success) {
          const returnval = response.xfvalue;
          $('#uploadfile-' + id + ' .qq-status').html('Успешно');
          $('#xf_video_check').val(returnval);
          $('.resultvideo_check').html(
            '<video width="400" height="300" controls="controls"><source src="/uploads/files/' + returnval + '"></source></video>' +
            '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="video_check"></button>'
          );
          $('#xfupload_video_check .qq-upload-button, #xfupload_video_check .qq-upload-button input').attr('disabled', 'disabled');
          setTimeout(function () {
            $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
          }, 1000);
        } else {
          $('#uploadfile-' + id + ' .qq-status').html('завершилось ошибкой');
          DLEalert('Завершилось ошибкой' + response.error, dle_info);
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () { $('#uploadfile-' + id).fadeOut('slow'); }, 4000);
        }
      },
      messages: DEFAULT_UPLOAD_MESSAGES,
      debug: false
    });

    if ($('#xf_video_check').val() !== '') {
      $('#xfupload_video_check .qq-upload-button, #xfupload_video_check .qq-upload-button input').attr('disabled', 'disabled');
    }
  }

  // ============================================================
  // ЗАГРУЗКА ГОЛОСОВОГО СООБЩЕНИЯ
  // ============================================================
  if ($('#xfupload_voice').length) {
    let voice_uploader;

    $(document).on('click', '.upload-remove-voice', function () {
      const $el = $(this);
      voice_uploader._handler.cancel($el.data('id'));
      $el.parent().css('transition', 'all 1s ease-out').remove();
    });

    voice_uploader = new qq.FileUploader({
      element: document.getElementById('xfupload_voice'),
      action: UPLOAD_URL,
      maxConnections: 1,
      multiple: false,
      allowdrop: true,
      encoding: 'multipart',
      sizeLimit: 0,
      allowedExtensions: AUDIO_EXTENSIONS,
      params: {
        subaction: 'upload',
        news_id: NEWS_ID,
        area: 'xfieldsfile',
        author: 'admin',
        xfname: 'voice',
        user_hash: USER_HASH_FILES
      },
      template:
        '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area"><label class="file-input"><div class="main-button file-input-button qq-upload-button"></div></label>' +
        '<div id="uploadedfile_video" style="min-height: 2px;"></div>' +
        '<ul class="qq-upload-list" style="display:none;"></ul>' +
        '</div></div>',
      onSubmit: function () { ShowLoading(''); },
      onProgress: function (id, fileName, loaded, total) {
        $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
        const proc = Math.round((loaded / total) * 100);
        $('#uploadfile-' + id + ' .uploading-progress-value').css('width', proc + '%').text(proc + '%');
      },
      onComplete: function (id, fileName, response) {
        HideLoading();
        if (response.success) {
          const returnval = response.xfvalue;
          $('#uploadfile-' + id + ' .qq-status').html('Успешно');
          $('#xf_voice').val(returnval);
          $('.resultvoice').html(
            '<audio src="/uploads/files/' + returnval + '" controls></audio>' +
            '<button class="uploaded-photos__item-remove" aria-label="удалить" data-type="voice"></button>'
          );
          $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').attr('disabled', 'disabled');
          setTimeout(function () {
            $('#uploadfile-' + id).fadeOut('slow', function () { $(this).remove(); });
          }, 1000);
        } else {
          $('#uploadfile-' + id + ' .qq-status').html('завершилось ошибкой');
          DLEalert('Завершилось ошибкой' + response.error, dle_info);
          if (response.error) {
            $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
          }
          setTimeout(function () { $('#uploadfile-' + id).fadeOut('slow'); }, 4000);
        }
      },
      messages: DEFAULT_UPLOAD_MESSAGES,
      debug: false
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
      xfimagegalerydelete_verifyimages('verify', $li.data('id'), that);
      return false;
    }

    if (type === 'voice') {
      DLEconfirm('Вы действительно хотите удалить голосовое сообщение?', dle_confirm, function () {
        function resetVoice() {
          $('.resultvoice').html('');
          $('#xf_voice').val('');
          $('#xfupload_voice .qq-upload-button, #xfupload_voice .qq-upload-button input').removeAttr('disabled');
        }
        if (NEWS_ID) {
          $.post(AJAX_URL, { mod: 'upload_new', deletevoice: 1, news_id: NEWS_ID }, function (data) {
            if (data === 'ok') resetVoice();
            else DLEalert('Произошла ошибка', 'Ошибка');
          });
        } else {
          resetVoice();
        }
      });
      return false;
    }

    if (type === 'video' || type === 'video_check') {
      const isCheck = type === 'video_check';
      const confirmMsg = 'Вы действительно хотите удалить видео?';
      DLEconfirm(confirmMsg, dle_confirm, function () {
        const resultSelector = isCheck ? '.resultvideo_check' : '.resultvideo';
        const fieldSelector = isCheck ? '#xf_video_check' : '#xf_video';
        const uploaderSelector = isCheck ? '#xfupload_video_check' : '#xfupload_video';
        const param = isCheck ? 'deletevideocheck' : 'deletevideo';

        function resetVideo() {
          $(resultSelector).html('');
          $(fieldSelector).val('');
          $(uploaderSelector + ' .qq-upload-button, ' + uploaderSelector + ' .qq-upload-button input').removeAttr('disabled');
        }

        if (NEWS_ID) {
          $.post(AJAX_URL, { mod: 'upload_new', [param]: 1, news_id: NEWS_ID }, function (data) {
            if (data === 'ok') resetVideo();
            else DLEalert('Произошла ошибка', 'Ошибка');
          });
        } else {
          resetVideo();
        }

        if (!isCheck) $('.delete_video').parent().remove();
      });
      return false;
    }

    // Обычное фото
    xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0('images', $li.data('id'), that);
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
      $(that).addClass('current').html('<svg><use xlink:href="/templates/'+dle_skin+'/img/sprite.svg#check-fill"></use></svg>Главная');
      $('.main_foto').html('<img src="' + img_url + '" alt="">');
      $('#xf_primary').val(img_url);
    }

    if (id && location.href.indexOf('/panel/add') === -1) {
      $.post(UPLOAD_URL, { selectedImages: 1, name: id, news_id: NEWS_ID }, function (data) {
        if (data === 'ok') {
          setMain();
          DLEalert('Главное фото изменено!', dle_info);
        } else {
          DLEalert('Произошла ошибка', 'Ошибка');
        }
      });
    } else {
      setMain();
    }

    return false;
  });

  // ============================================================
  // ГЛОБАЛЬНЫЕ ФУНКЦИИ
  // ============================================================
  window.xfimagegalerydelete_verifyimages = function (xfname, xfvalue, that) {
    DLEconfirm('Вы действительно хотите удалить изображение?', dle_info, function () {
      ShowLoading('');
      $.post(UPLOAD_URL, {
        subaction: 'deluploads_verify',
        news_id: NEWS_ID,
        author: '',
        'images[]': xfvalue
      }, function () {
        HideLoading('');
        $(that).closest('li').remove();
        totaluploaded_verifyimages--;
        xfsinc('verifyimages');
        if (maxallowfiles_verifyimages && totaluploaded_verifyimages < maxallowfiles_verifyimages) {
          $('#xfupload_' + xfname + ' .qq-upload-button, #xfupload_' + xfname + ' .qq-upload-button input').removeAttr('disabled');
        }
      });
    });
    return false;
  };

  window.xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0 = function (xfname, xfvalue, that) {
    DLEconfirm('Вы действительно хотите удалить изображение?', dle_info, function () {
      ShowLoading('');

      if ($(that).closest('li').find('.make-main').hasClass('current')) {
        $('.main_foto').html('');
      }

      $.post(UPLOAD_URL, {
        subaction: 'deluploads',
        user_hash: USER_HASH_IMAGES,
        news_id: NEWS_ID,
        author: '',
        'images[]': xfvalue
      }, function () {
        HideLoading('');
        $(that).closest('li').remove();
        totaluploaded_59b514174bffe4ae402b3d63aad79fe0--;
        xfsinc('images');
        $('#xfupload_' + xfname + ' .qq-upload-button, #xfupload_' + xfname + ' .qq-upload-button input').removeAttr('disabled');
      });
    });
    return false;
  };

  window.xfsinc = function (xfname) {
    const order = [];
    $('.images_list .uploaded-photos__item').each(function () {
      order.push($(this).data('id').toString().trim());
    });
    $('#xf_' + xfname).val(order.join(',_,'));
  };
});

// ============================================================
// ГЛОБАЛЬНЫЕ СЧЁТЧИКИ
// ============================================================
var maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 = 30;
var maxallowfiles_verifyimages = 10;
var totaluploaded_59b514174bffe4ae402b3d63aad79fe0 = 0;
var totaluploaded_verifyimages = 0;
var totalqueue_59b514174bffe4ae402b3d63aad79fe0 = 0;
var total_verifyimages = 0;