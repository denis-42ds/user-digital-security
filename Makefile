.PHONY: test check clean

# Запуск тестов ядра
test:
	node --test tests/

# Проверка синтаксиса всех JS-файлов
check:
	find site/js tests -name '*.js' -print0 | xargs -0 -n1 node --check

# Удаление артефактов сборки
clean:
	rm -rf dist
